import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import axios from 'axios';
import { ENV } from '../config/env';
import { withOptionalTransaction } from '../config/mongo';
import {
  UserModel,
  StudentProfileModel,
  TeacherProfileModel,
  LearnerStateModel,
  AccessibilityPreferenceModel,
  AttemptModel,
  AssessmentModel,
  ReadingSessionModel,
  RecommendationModel,
  AIInteractionModel,
} from '../models';
import { notDeleted } from '../utils/mongoHelpers';
import { recordAuditLog } from '../utils/audit';
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
  UnauthorizedError,
} from '../middleware/error.middleware';

function hashToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

function signAccessToken(user: { id: string; email: string; role: string }) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    ENV.JWT_SECRET,
    { expiresIn: ENV.JWT_ACCESS_EXPIRES_IN as jwt.SignOptions['expiresIn'] }
  );
}

function signRefreshToken(user: { id: string; email: string; role: string }) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, type: 'refresh' },
    ENV.JWT_REFRESH_SECRET,
    { expiresIn: ENV.JWT_REFRESH_EXPIRES_IN as jwt.SignOptions['expiresIn'] }
  );
}

interface JwksCacheEntry {
  fetchedAt: number;
  keys: Record<string, any>[];
}

const jwksCache = new Map<string, JwksCacheEntry>();

function resolveTrustedClerkIssuer(): string {
  if (ENV.CLERK_ISSUER) {
    return ENV.CLERK_ISSUER.replace(/\/+$/, '');
  }
  const pk = ENV.CLERK_PUBLISHABLE_KEY;
  if (!pk) {
    throw new UnauthorizedError(
      'Clerk integration is not configured on backend (missing CLERK_PUBLISHABLE_KEY / CLERK_ISSUER)'
    );
  }
  const encoded = pk.replace(/^pk_(test|live)_/, '');
  const decodedHost = Buffer.from(encoded, 'base64')
    .toString('utf8')
    .replace(/\$$/, '')
    .trim();
  if (!decodedHost || decodedHost.includes('/') || decodedHost.includes(' ')) {
    throw new UnauthorizedError('Malformed Clerk publishable key configuration');
  }
  return `https://${decodedHost}`;
}

async function verifyClerkJwtRS256(clerkToken: string): Promise<{
  sub: string;
  email?: string;
  name?: string;
}> {
  const issuer = resolveTrustedClerkIssuer();
  const decoded = jwt.decode(clerkToken, { complete: true }) as {
    header?: { kid?: string; alg?: string };
  } | null;

  if (!decoded?.header?.kid || decoded.header.alg !== 'RS256') {
    throw new UnauthorizedError('Invalid Clerk session token header');
  }

  const cached = jwksCache.get(issuer);
  let keys: Record<string, any>[] = [];
  if (cached && Date.now() - cached.fetchedAt < 10 * 60 * 1000) {
    keys = cached.keys;
  } else {
    const jwksRes = await axios.get(`${issuer}/.well-known/jwks.json`, { timeout: 5000 });
    keys = Array.isArray(jwksRes.data?.keys) ? jwksRes.data.keys : [];
    jwksCache.set(issuer, { fetchedAt: Date.now(), keys });
  }

  const matchingJwk = keys.find((k) => k.kid === decoded.header!.kid);
  if (!matchingJwk) {
    throw new UnauthorizedError('Matching Clerk JWKS public key not found');
  }

  const publicKeyPem = crypto
    .createPublicKey({ key: matchingJwk as any, format: 'jwk' })
    .export({ type: 'spki', format: 'pem' });

  const verified = jwt.verify(clerkToken, publicKeyPem, {
    algorithms: ['RS256'],
    issuer,
  }) as { sub?: string; email?: string; name?: string };

  if (!verified?.sub) {
    throw new UnauthorizedError('Clerk token missing subject claim');
  }

  let email = verified.email;
  let name = verified.name;

  if ((!email || !name) && ENV.CLERK_SECRET_KEY) {
    try {
      const userRes = await axios.get(`https://api.clerk.com/v1/users/${encodeURIComponent(verified.sub)}`, {
        headers: { Authorization: `Bearer ${ENV.CLERK_SECRET_KEY}` },
        timeout: 4500,
      });
      const cu = userRes.data;
      const primaryEmail = cu?.email_addresses?.find(
        (e: any) => e.id === cu.primary_email_address_id
      )?.email_address;
      email = email || primaryEmail || cu?.email_addresses?.[0]?.email_address;
      const full = [cu?.first_name, cu?.last_name].filter(Boolean).join(' ').trim();
      name = name || full || cu?.username || undefined;
    } catch {
      // Fall back to client-supplied verified session hints if Clerk Backend API is unreachable
    }
  }

  return { sub: verified.sub, email, name };
}

export class AuthService {
  static async registerUser(data: {
    name: string;
    email: string;
    password: string;
    role?: 'STUDENT' | 'TEACHER' | 'RESEARCHER';
    age?: number;
    gradeLevel?: string;
    dyslexiaSeverity?: 'MILD' | 'MODERATE' | 'SEVERE';
    school?: string;
    consentAccepted?: boolean;
    guardianEmail?: string;
    guardianConsentVerified?: boolean;
    researchConsentOptIn?: boolean;
    speechRecognitionConsent?: boolean;
    ipAddress?: string;
    userAgent?: string;
  }) {
    const email = data.email.toLowerCase().trim();
    const existing = await UserModel.findOne({ email, ...notDeleted });
    if (existing) {
      throw new ConflictError('User with this email already exists');
    }

    const role = data.role || 'STUDENT';
    const age = data.age ?? 10;
    const guardianRequired = role === 'STUDENT' && age < 13;

    if (data.consentAccepted === false) {
      throw new BadRequestError('Explicit platform privacy consent is required to register');
    }

    const passwordHash = await bcrypt.hash(data.password, 10);

    const created = await withOptionalTransaction(async (session) => {
      const [user] = await UserModel.create(
        [
          {
            name: data.name.trim(),
            email,
            passwordHash,
            role,
            consentAccepted: Boolean(data.consentAccepted ?? true),
            consentTimestamp: new Date(),
            guardianConsentRequired: guardianRequired,
            guardianConsentVerified: guardianRequired
              ? Boolean(data.guardianConsentVerified)
              : true,
            guardianEmail: data.guardianEmail?.toLowerCase().trim() || null,
            lastLoginAt: new Date(),
          },
        ],
        { session }
      );

      let studentId: string | undefined;
      let teacherId: string | undefined;

      if (role === 'STUDENT') {
        const anonCode = `ANON-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
        const [studentProfile] = await StudentProfileModel.create(
          [
            {
              userId: user._id,
              age,
              gradeLevel: data.gradeLevel || 'Grade 5',
              readingLevel:
                data.dyslexiaSeverity === 'SEVERE'
                  ? 'Emerging'
                  : data.dyslexiaSeverity === 'MILD'
                  ? 'Advanced'
                  : 'Intermediate',
              dyslexiaSeverity: data.dyslexiaSeverity || 'MODERATE',
              anonymizedResearchId: anonCode,
              researchConsentOptIn: Boolean(data.researchConsentOptIn),
              speechRecognitionConsent: Boolean(data.speechRecognitionConsent),
              guardianConsentStatus: guardianRequired
                ? data.guardianConsentVerified
                  ? 'VERIFIED'
                  : 'PENDING'
                : 'NOT_REQUIRED',
            },
          ],
          { session }
        );

        studentId = studentProfile._id.toString();

        await LearnerStateModel.create(
          [
            {
              studentId: studentProfile._id,
              readingAccuracy: 68.0,
              comprehensionScore: 72.0,
              averageResponseTime: 6500.0,
              errorRate: 0.28,
              audioPerformance: 84.0,
              textPerformance: 62.0,
              currentDifficulty: 'MEDIUM',
              preferredModality: 'AUDIO_TEXT',
              pacingMode: 'STANDARD',
              feedbackStrategy: 'ENCOURAGING_ELABORATE',
              engagementScore: 85.0,
              recentPerformanceTrend: 'STABLE',
            },
          ],
          { session }
        );

        await AccessibilityPreferenceModel.create(
          [
            {
              studentId: studentProfile._id,
              fontSize: 'medium',
              fontFamily: 'Lexend',
              letterSpacing: 'wide',
              wordSpacing: 'wide',
              lineSpacing: 'comfortable',
              readingWidth: 'comfortable',
              pageTint: 'cream',
              readingSpeed: 1.0,
              audioAutoPlay: true,
              highlightReading: true,
              highContrast: false,
              focusOverlay: false,
              lineFocus: false,
              paragraphFocus: false,
              reducedMotion: false,
              theme: 'light',
            },
          ],
          { session }
        );
      } else if (role === 'TEACHER') {
        const [teacherProfile] = await TeacherProfileModel.create(
          [
            {
              userId: user._id,
              school: data.school || 'AdaptLearn Academy',
              department: 'Special Education',
            },
          ],
          { session }
        );
        teacherId = teacherProfile._id.toString();
      }

      return { user, studentId, teacherId };
    });

    const tokenPayload = {
      id: created.user._id.toString(),
      email: created.user.email,
      role: created.user.role,
    };
    const token = signAccessToken(tokenPayload);
    const refreshToken = signRefreshToken(tokenPayload);

    await UserModel.updateOne(
      { _id: created.user._id },
      {
        $push: {
          refreshSessions: {
            $each: [
              {
                tokenHash: hashToken(refreshToken),
                createdAt: new Date(),
                expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
                userAgent: data.userAgent?.slice(0, 200),
              },
            ],
            $slice: -5,
          },
        },
      }
    );

    await recordAuditLog({
      actorUserId: created.user._id.toString(),
      actorRole: created.user.role,
      action: 'USER_REGISTERED',
      targetCollection: 'users',
      targetId: created.user._id.toString(),
      ipAddress: data.ipAddress,
      metadata: { role, guardianRequired },
    });

    return {
      user: {
        id: created.user._id.toString(),
        name: created.user.name,
        email: created.user.email,
        role: created.user.role,
        studentId: created.studentId,
        teacherId: created.teacherId,
      },
      token,
      refreshToken,
    };
  }

  static async loginUser(data: {
    email: string;
    password: string;
    ipAddress?: string;
    userAgent?: string;
  }) {
    const email = data.email.toLowerCase().trim();
    const user = await UserModel.findOne({ email, ...notDeleted });
    if (!user) {
      await recordAuditLog({
        actorRole: 'ANONYMOUS',
        action: 'USER_LOGIN_FAILED',
        ipAddress: data.ipAddress,
        metadata: { reason: 'user_not_found' },
        status: 'DENIED',
      });
      throw new UnauthorizedError('Invalid email or password');
    }

    if (!user.passwordHash) {
      throw new UnauthorizedError(
        'This account uses Clerk sign-in. Please continue with Clerk on the Sign In page.'
      );
    }

    const valid = await bcrypt.compare(data.password, user.passwordHash);
    if (!valid) {
      await recordAuditLog({
        actorUserId: user._id.toString(),
        actorRole: user.role,
        action: 'USER_LOGIN_FAILED',
        ipAddress: data.ipAddress,
        metadata: { reason: 'bad_password' },
        status: 'DENIED',
      });
      throw new UnauthorizedError('Invalid email or password');
    }

    const [studentProfile, teacherProfile] = await Promise.all([
      StudentProfileModel.findOne({ userId: user._id, ...notDeleted }).select('_id'),
      TeacherProfileModel.findOne({ userId: user._id, ...notDeleted }).select('_id'),
    ]);

    const payload = { id: user._id.toString(), email: user.email, role: user.role };
    const token = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    await UserModel.updateOne(
      { _id: user._id },
      {
        $set: { lastLoginAt: new Date() },
        $push: {
          refreshSessions: {
            $each: [
              {
                tokenHash: hashToken(refreshToken),
                createdAt: new Date(),
                expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
                userAgent: data.userAgent?.slice(0, 200),
              },
            ],
            $slice: -5,
          },
        },
      }
    );

    await recordAuditLog({
      actorUserId: user._id.toString(),
      actorRole: user.role,
      action: 'USER_LOGIN_SUCCESS',
      targetCollection: 'users',
      targetId: user._id.toString(),
      ipAddress: data.ipAddress,
    });

    return {
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        studentId: studentProfile?._id.toString(),
        teacherId: teacherProfile?._id.toString(),
      },
      token,
      refreshToken,
    };
  }

  static async exchangeClerkSession(data: {
    clerkToken: string;
    role?: 'STUDENT' | 'TEACHER' | 'RESEARCHER';
    email?: string;
    name?: string;
    researchConsentOptIn?: boolean;
    speechRecognitionConsent?: boolean;
    ipAddress?: string;
    userAgent?: string;
  }) {
    const claims = await verifyClerkJwtRS256(data.clerkToken);
    const resolvedEmail = (claims.email || data.email || `${claims.sub}@clerk.adaptlearn.local`)
      .toLowerCase()
      .trim();
    const resolvedName = (claims.name || data.name || resolvedEmail.split('@')[0] || 'AdaptLearn Learner')
      .trim()
      .slice(0, 120);

    let user = await UserModel.findOne({
      $or: [{ clerkUserId: claims.sub }, { email: resolvedEmail }],
      ...notDeleted,
    });

    let studentId: string | undefined;
    let teacherId: string | undefined;

    if (!user) {
      const role = data.role === 'TEACHER' || data.role === 'RESEARCHER' ? data.role : 'STUDENT';
      const created = await withOptionalTransaction(async (session) => {
        const [newUser] = await UserModel.create(
          [
            {
              clerkUserId: claims.sub,
              name: resolvedName.length >= 2 ? resolvedName : 'AdaptLearn User',
              email: resolvedEmail,
              passwordHash: null,
              role,
              consentAccepted: true,
              consentTimestamp: new Date(),
              guardianConsentRequired: false,
              guardianConsentVerified: true,
              lastLoginAt: new Date(),
            },
          ],
          { session }
        );

        let sid: string | undefined;
        let tid: string | undefined;
        if (role === 'STUDENT') {
          const anonCode = `ANON-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
          const [sp] = await StudentProfileModel.create(
            [
              {
                userId: newUser._id,
                age: 14,
                gradeLevel: 'Grade 6',
                readingLevel: 'Intermediate',
                dyslexiaSeverity: 'MODERATE',
                anonymizedResearchId: anonCode,
                researchConsentOptIn: Boolean(data.researchConsentOptIn),
                speechRecognitionConsent: Boolean(data.speechRecognitionConsent),
                guardianConsentStatus: 'NOT_REQUIRED',
              },
            ],
            { session }
          );
          sid = sp._id.toString();

          await LearnerStateModel.create([{ studentId: sp._id }], { session });
          await AccessibilityPreferenceModel.create([{ studentId: sp._id }], { session });
        } else if (role === 'TEACHER') {
          const [tp] = await TeacherProfileModel.create(
            [{ userId: newUser._id, school: 'AdaptLearn Partner School', department: 'Literacy' }],
            { session }
          );
          tid = tp._id.toString();
        }
        return { newUser, sid, tid };
      });

      user = created.newUser;
      studentId = created.sid;
      teacherId = created.tid;
    } else {
      if (!user.clerkUserId) {
        user.clerkUserId = claims.sub;
        await user.save();
      }
      const [sp, tp] = await Promise.all([
        StudentProfileModel.findOne({ userId: user._id, ...notDeleted }).select('_id'),
        TeacherProfileModel.findOne({ userId: user._id, ...notDeleted }).select('_id'),
      ]);
      studentId = sp?._id?.toString();
      teacherId = tp?._id?.toString();
    }

    const payload = { id: user!._id.toString(), email: user!.email, role: user!.role };
    const token = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    await UserModel.updateOne(
      { _id: user!._id },
      {
        $set: { lastLoginAt: new Date() },
        $push: {
          refreshSessions: {
            $each: [
              {
                tokenHash: hashToken(refreshToken),
                createdAt: new Date(),
                expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
                userAgent: data.userAgent?.slice(0, 200),
              },
            ],
            $slice: -5,
          },
        },
      }
    );

    await recordAuditLog({
      actorUserId: user!._id.toString(),
      actorRole: user!.role,
      action: 'CLERK_SESSION_EXCHANGED',
      targetCollection: 'users',
      targetId: user!._id.toString(),
      ipAddress: data.ipAddress,
    });

    return {
      user: {
        id: user!._id.toString(),
        name: user!.name,
        email: user!.email,
        role: user!.role,
        studentId,
        teacherId,
      },
      token,
      refreshToken,
    };
  }

  static async refreshAccessToken(rawRefreshToken: string, userAgent?: string) {
    let decoded: { id: string; email: string; role: string; type?: string };
    try {
      decoded = jwt.verify(rawRefreshToken, ENV.JWT_REFRESH_SECRET) as any;
    } catch {
      throw new UnauthorizedError('Invalid or expired refresh token');
    }

    const tokenHash = hashToken(rawRefreshToken);
    const user = await UserModel.findOne({
      _id: decoded.id,
      ...notDeleted,
      'refreshSessions.tokenHash': tokenHash,
    });

    if (!user) {
      throw new UnauthorizedError('Refresh session revoked or expired');
    }

    const payload = { id: user._id.toString(), email: user.email, role: user.role };
    const newAccessToken = signAccessToken(payload);
    const newRefreshToken = signRefreshToken(payload);

    await UserModel.updateOne(
      { _id: user._id },
      { $pull: { refreshSessions: { tokenHash } } }
    );
    await UserModel.updateOne(
      { _id: user._id },
      {
        $push: {
          refreshSessions: {
            $each: [
              {
                tokenHash: hashToken(newRefreshToken),
                createdAt: new Date(),
                expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
                userAgent: userAgent?.slice(0, 200),
              },
            ],
            $slice: -5,
          },
        },
      }
    );

    return { token: newAccessToken, refreshToken: newRefreshToken };
  }

  static async logoutSession(userId: string, rawRefreshToken?: string) {
    if (rawRefreshToken) {
      await UserModel.updateOne(
        { _id: userId },
        { $pull: { refreshSessions: { tokenHash: hashToken(rawRefreshToken) } } }
      );
    } else {
      await UserModel.updateOne({ _id: userId }, { $set: { refreshSessions: [] } });
    }
    return { loggedOut: true };
  }

  static async getMe(userId: string) {
    const user = await UserModel.findOne({ _id: userId, ...notDeleted })
      .select('-passwordHash -refreshSessions')
      .lean();
    if (!user) throw new NotFoundError('User not found');

    let studentProfile: any = null;
    let learnerState: any = null;
    let accessibility: any = null;
    let teacherProfile: any = null;

    if (user.role === 'STUDENT') {
      studentProfile = await StudentProfileModel.findOne({
        userId: user._id,
        ...notDeleted,
      }).lean();
      if (studentProfile) {
        [learnerState, accessibility] = await Promise.all([
          LearnerStateModel.findOne({ studentId: studentProfile._id }).lean(),
          AccessibilityPreferenceModel.findOne({ studentId: studentProfile._id }).lean(),
        ]);
      }
    } else if (user.role === 'TEACHER') {
      teacherProfile = await TeacherProfileModel.findOne({
        userId: user._id,
        ...notDeleted,
      }).lean();
    }

    return {
      ...user,
      id: user._id.toString(),
      studentId: studentProfile?._id?.toString(),
      teacherId: teacherProfile?._id?.toString(),
      studentProfile: studentProfile
        ? { ...studentProfile, learnerState, accessibility }
        : null,
      teacherProfile,
    };
  }

  static async updateConsent(
    userId: string,
    updates: {
      consentAccepted?: boolean;
      researchConsentOptIn?: boolean;
      speechRecognitionConsent?: boolean;
      guardianConsentVerified?: boolean;
      guardianEmail?: string;
    },
    ipAddress?: string
  ) {
    const user = await UserModel.findOne({ _id: userId, ...notDeleted });
    if (!user) throw new NotFoundError('User not found');

    if (updates.consentAccepted !== undefined) {
      user.consentAccepted = updates.consentAccepted;
      user.consentTimestamp = new Date();
    }
    if (updates.guardianConsentVerified !== undefined) {
      user.guardianConsentVerified = updates.guardianConsentVerified;
    }
    if (updates.guardianEmail !== undefined) {
      user.guardianEmail = updates.guardianEmail.toLowerCase().trim();
    }
    await user.save();

    const studentProfile = await StudentProfileModel.findOne({ userId: user._id, ...notDeleted });
    if (studentProfile) {
      if (updates.researchConsentOptIn !== undefined) {
        studentProfile.researchConsentOptIn = updates.researchConsentOptIn;
      }
      if (updates.speechRecognitionConsent !== undefined) {
        studentProfile.speechRecognitionConsent = updates.speechRecognitionConsent;
      }
      if (updates.guardianConsentVerified !== undefined) {
        studentProfile.guardianConsentStatus = updates.guardianConsentVerified
          ? 'VERIFIED'
          : 'PENDING';
      }
      await studentProfile.save();
    }

    await recordAuditLog({
      actorUserId: userId,
      actorRole: user.role,
      action: 'CONSENT_UPDATED',
      targetCollection: 'student_profiles',
      targetId: studentProfile?._id?.toString(),
      ipAddress,
      metadata: updates,
    });

    return { status: 'updated', consentAccepted: user.consentAccepted };
  }

  static async exportPersonalData(userId: string, ipAddress?: string) {
    const user = await UserModel.findOne({ _id: userId, ...notDeleted })
      .select('-passwordHash -refreshSessions')
      .lean();
    if (!user) throw new NotFoundError('User not found');

    const student = await StudentProfileModel.findOne({ userId: user._id }).lean();
    const exportBundle: Record<string, unknown> = {
      exportedAt: new Date().toISOString(),
      user,
    };

    if (student) {
      const [
        learnerState,
        accessibility,
        assessments,
        readingSessions,
        attempts,
        recommendations,
        aiInteractions,
      ] = await Promise.all([
        LearnerStateModel.findOne({ studentId: student._id }).lean(),
        AccessibilityPreferenceModel.findOne({ studentId: student._id }).lean(),
        AssessmentModel.find({ studentId: student._id }).sort({ createdAt: -1 }).lean(),
        ReadingSessionModel.find({ studentId: student._id }).sort({ startedAt: -1 }).limit(100).lean(),
        AttemptModel.find({ studentId: student._id }).sort({ timestamp: -1 }).limit(200).lean(),
        RecommendationModel.find({ studentId: student._id }).sort({ createdAt: -1 }).limit(50).lean(),
        AIInteractionModel.find({ studentId: student._id }).sort({ timestamp: -1 }).limit(100).lean(),
      ]);
      exportBundle.studentProfile = student;
      exportBundle.learnerState = learnerState;
      exportBundle.accessibilityPreferences = accessibility;
      exportBundle.assessments = assessments;
      exportBundle.readingSessions = readingSessions;
      exportBundle.attempts = attempts;
      exportBundle.recommendations = recommendations;
      exportBundle.aiInteractions = aiInteractions;
    }

    await recordAuditLog({
      actorUserId: userId,
      actorRole: user.role,
      action: 'PERSONAL_DATA_EXPORTED',
      targetCollection: 'users',
      targetId: userId,
      ipAddress,
    });

    return exportBundle;
  }

  static async softDeleteAccount(userId: string, ipAddress?: string) {
    const now = new Date();
    const user = await UserModel.findOne({ _id: userId, ...notDeleted });
    if (!user) throw new NotFoundError('User not found');

    user.deletedAt = now;
    user.refreshSessions = [];
    user.email = `deleted.${user._id.toString()}@redacted.local`;
    user.name = 'Deleted Learner';
    await user.save();

    await Promise.all([
      StudentProfileModel.updateOne(
        { userId: user._id },
        { $set: { deletedAt: now, researchConsentOptIn: false, speechRecognitionConsent: false } }
      ),
      TeacherProfileModel.updateOne({ userId: user._id }, { $set: { deletedAt: now } }),
    ]);

    await recordAuditLog({
      actorUserId: userId,
      actorRole: user.role,
      action: 'ACCOUNT_SOFT_DELETED',
      targetCollection: 'users',
      targetId: userId,
      ipAddress,
    });

    return { status: 'deleted', deletedAt: now.toISOString() };
  }
}

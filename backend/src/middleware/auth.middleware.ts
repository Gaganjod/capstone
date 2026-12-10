import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { ENV } from '../config/env';
import { UserModel, StudentProfileModel, TeacherProfileModel } from '../models';
import { notDeleted } from '../utils/mongoHelpers';
import { recordAuditLog } from '../utils/audit';
import { ForbiddenError, UnauthorizedError } from './error.middleware';

export interface AuthUserPayload {
  id: string;
  email: string;
  role: 'STUDENT' | 'TEACHER' | 'RESEARCHER' | 'ADMIN';
  studentId?: string;
  teacherId?: string;
}

export interface AuthRequest extends Request {
  user?: AuthUserPayload;
}

async function resolveAuthPayload(token: string): Promise<AuthUserPayload> {
  const decoded = jwt.verify(token, ENV.JWT_SECRET) as {
    id: string;
    email: string;
    role: AuthUserPayload['role'];
  };

  const userDoc = await UserModel.findOne({ _id: decoded.id, ...notDeleted }).select('_id email role');
  if (!userDoc) {
    throw new UnauthorizedError('Account not found or deactivated');
  }

  let studentId: string | undefined;
  let teacherId: string | undefined;

  if (userDoc.role === 'STUDENT') {
    const sp = await StudentProfileModel.findOne({ userId: userDoc._id, ...notDeleted }).select('_id');
    studentId = sp?._id?.toString();
  } else if (userDoc.role === 'TEACHER') {
    const tp = await TeacherProfileModel.findOne({ userId: userDoc._id, ...notDeleted }).select('_id');
    teacherId = tp?._id?.toString();
  }

  return {
    id: userDoc._id.toString(),
    email: userDoc.email,
    role: userDoc.role,
    studentId,
    teacherId,
  };
}

export const authenticateJWT = async (req: AuthRequest, _res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedError('Access token missing or malformed');
    }
    const token = authHeader.split(' ')[1];
    req.user = await resolveAuthPayload(token);
    next();
  } catch (err) {
    if (err instanceof UnauthorizedError) return next(err);
    return next(new UnauthorizedError('Invalid or expired access token'));
  }
};

export const optionalAuth = async (req: AuthRequest, _res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      req.user = await resolveAuthPayload(token);
    }
  } catch {
    // Optional auth ignores expired/invalid guest token silently
  }
  next();
};

export const requireRole = (roles: AuthUserPayload['role'][]) => {
  return async (req: AuthRequest, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required'));
    }
    if (!roles.includes(req.user.role)) {
      await recordAuditLog({
        actorUserId: req.user.id,
        actorRole: req.user.role,
        action: 'RBAC_ACCESS_DENIED',
        ipAddress: req.ip,
        metadata: { path: req.originalUrl, requiredRoles: roles },
        status: 'DENIED',
      });
      return next(new ForbiddenError(`Requires one of roles: ${roles.join(', ')}`));
    }
    next();
  };
};

/**
 * Ensures a student can only read/write their own record, while allowing
 * authorized roles (e.g., TEACHER, ADMIN) to view/manage learners.
 */
export const requireSelfOrRoles = (
  paramKey: string,
  allowedRoles: AuthUserPayload['role'][] = ['TEACHER', 'ADMIN']
) => {
  return async (req: AuthRequest, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required'));
    }

    if (allowedRoles.includes(req.user.role)) {
      return next();
    }

    const requestedId = req.params[paramKey] || req.body?.[paramKey];
    if (
      req.user.role === 'STUDENT' &&
      requestedId &&
      (requestedId === req.user.studentId || requestedId === req.user.id)
    ) {
      return next();
    }

    await recordAuditLog({
      actorUserId: req.user.id,
      actorRole: req.user.role,
      action: 'STUDENT_DATA_ACCESS_DENIED',
      targetId: String(requestedId || ''),
      ipAddress: req.ip,
      metadata: { path: req.originalUrl },
      status: 'DENIED',
    });

    return next(new ForbiddenError('You are not authorized to access this learner profile'));
  };
};

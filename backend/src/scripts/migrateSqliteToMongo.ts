import fs from 'fs';
import path from 'path';
import { connectMongo, disconnectMongo } from '../config/mongo';
import {
  UserModel,
  StudentProfileModel,
  TeacherProfileModel,
  LearnerStateModel,
  AccessibilityPreferenceModel,
  CourseModel,
  LessonModel,
  QuestionModel,
  AttemptModel,
  RecommendationModel,
  RecommendationExplanationModel,
  ExperimentSessionModel,
  AIInteractionModel,
  AuditLogModel,
} from '../models';

/**
 * Repeatable idempotent migration utility: copies existing records from legacy
 * SQLite (backend/prisma/dev.db) into MongoDB (`adaptlearn_ai`) if dev.db exists.
 */
export async function migrateSqliteToMongo() {
  const sqlitePath = path.resolve(__dirname, '../../prisma/dev.db');
  if (!fs.existsSync(sqlitePath)) {
    console.log('ℹ️  No legacy SQLite database found at prisma/dev.db — skipping SQLite migration.');
    return { migrated: false, reason: 'no_sqlite_file' };
  }

  await connectMongo();
  let PrismaClientCtor: any;
  try {
    // Dynamic load so runtime & CI builds do not depend on generated @prisma/client
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    PrismaClientCtor = require('@prisma/client').PrismaClient;
  } catch {
    console.log('ℹ️  @prisma/client is not installed — skipping legacy SQLite read.');
    return { migrated: false, reason: 'prisma_not_installed' };
  }
  const prisma = new PrismaClientCtor();

  try {
    const users = await prisma.user.findMany({
      include: { studentProfile: true, teacherProfile: true },
    });
    const courses = await prisma.course.findMany({
      include: { lessons: { include: { questions: true } } },
    });
    const learnerStates = await prisma.learnerState.findMany();
    const prefs = await prisma.accessibilityPreference.findMany();
    const attempts = await prisma.attempt.findMany();
    const recommendations = await prisma.recommendation.findMany({
      include: { explanation: true },
    });
    const expSessions = await prisma.experimentSession.findMany();
    const aiLogs = await prisma.aIInteraction.findMany();

    const userIdMap = new Map<string, any>();
    const studentIdMap = new Map<string, any>();
    const courseIdMap = new Map<string, any>();
    const lessonIdMap = new Map<string, any>();
    const questionIdMap = new Map<string, any>();

    for (let idx = 0; idx < users.length; idx++) {
      const u = users[idx];
      const mongoUser = await UserModel.findOneAndUpdate(
        { email: u.email.toLowerCase() },
        {
          name: u.name,
          email: u.email.toLowerCase(),
          passwordHash: u.passwordHash,
          role: (u.role as any) || 'STUDENT',
          consentAccepted: true,
          consentTimestamp: u.createdAt,
          deletedAt: null,
        },
        { upsert: true, returnDocument: 'after' }
      );
      userIdMap.set(u.id, mongoUser._id);

      if (u.studentProfile) {
        const sp = u.studentProfile;
        const mongoStudent = await StudentProfileModel.findOneAndUpdate(
          { userId: mongoUser._id },
          {
            userId: mongoUser._id,
            age: sp.age,
            gradeLevel: sp.gradeLevel,
            readingLevel: sp.readingLevel,
            dyslexiaSeverity: (sp.dyslexiaSeverity as any) || 'MODERATE',
            anonymizedResearchId: `ANON-MIG-${String(idx + 1).padStart(4, '0')}`,
            guardianConsentStatus: sp.age < 13 ? 'VERIFIED' : 'NOT_REQUIRED',
            researchConsentOptIn: true,
            deletedAt: null,
          },
          { upsert: true, returnDocument: 'after' }
        );
        studentIdMap.set(sp.id, mongoStudent._id);
      }

      if (u.teacherProfile) {
        await TeacherProfileModel.findOneAndUpdate(
          { userId: mongoUser._id },
          {
            userId: mongoUser._id,
            school: u.teacherProfile.school,
            department: u.teacherProfile.department,
            deletedAt: null,
          },
          { upsert: true, returnDocument: 'after' }
        );
      }
    }

    for (const c of courses) {
      const slug = c.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      const mongoCourse = await CourseModel.findOneAndUpdate(
        { slug },
        {
          slug,
          title: c.title,
          description: c.description,
          category: c.category,
          icon: c.icon,
          isPublished: true,
          deletedAt: null,
        },
        { upsert: true, returnDocument: 'after' }
      );
      courseIdMap.set(c.id, mongoCourse._id);

      for (const l of c.lessons) {
        const lessonSlug = `lesson-${l.order}`;
        const mongoLesson = await LessonModel.findOneAndUpdate(
          { slug: lessonSlug },
          {
            courseId: mongoCourse._id,
            slug: lessonSlug,
            title: l.title,
            summary: l.summary,
            content: l.content,
            simplifiedContent: l.simplifiedContent,
            audioUrl: l.audioUrl,
            difficulty: (l.difficulty as any) || 'MEDIUM',
            order: l.order,
            isAIGenerated: false,
            reviewStatus: 'APPROVED',
            deletedAt: null,
          },
          { upsert: true, returnDocument: 'after' }
        );
        lessonIdMap.set(l.id, mongoLesson._id);

        for (const q of l.questions) {
          let parsedOptions: string[] = [];
          try {
            parsedOptions = JSON.parse(q.options);
          } catch {
            parsedOptions = ['Option A', 'Option B'];
          }
          const mongoQ = await QuestionModel.findOneAndUpdate(
            { lessonId: mongoLesson._id, questionText: q.questionText },
            {
              lessonId: mongoLesson._id,
              questionText: q.questionText,
              options: parsedOptions,
              correctAnswer: q.correctAnswer,
              explanation: q.explanation,
              simplifiedExplanation: q.simplifiedExplanation,
              difficulty: (q.difficulty as any) || 'MEDIUM',
              concept: q.concept,
              audioUrl: q.audioUrl,
              deletedAt: null,
            },
            { upsert: true, returnDocument: 'after' }
          );
          questionIdMap.set(q.id, mongoQ._id);
        }
      }
    }

    for (const ls of learnerStates) {
      const mStudentId = studentIdMap.get(ls.studentId);
      if (!mStudentId) continue;
      await LearnerStateModel.findOneAndUpdate(
        { studentId: mStudentId },
        {
          studentId: mStudentId,
          readingAccuracy: ls.readingAccuracy,
          comprehensionScore: ls.comprehensionScore,
          averageResponseTime: ls.averageResponseTime,
          errorRate: ls.errorRate,
          audioPerformance: ls.audioPerformance,
          textPerformance: ls.textPerformance,
          currentDifficulty: ls.currentDifficulty,
          preferredModality: ls.preferredModality,
          pacingMode: ls.pacingMode,
          feedbackStrategy: ls.feedbackStrategy,
          engagementScore: ls.engagementScore,
          recentPerformanceTrend: ls.recentPerformanceTrend,
          attemptHistoryCount: ls.attemptHistoryCount,
        },
        { upsert: true, returnDocument: 'after' }
      );
    }

    for (const ap of prefs) {
      const mStudentId = studentIdMap.get(ap.studentId);
      if (!mStudentId) continue;
      await AccessibilityPreferenceModel.findOneAndUpdate(
        { studentId: mStudentId },
        {
          studentId: mStudentId,
          fontSize: ap.fontSize,
          fontFamily: ap.fontFamily === 'Comic Sans MS' ? 'OpenDyslexic' : ap.fontFamily,
          letterSpacing: ap.letterSpacing,
          lineSpacing: ap.lineSpacing,
          readingSpeed: ap.readingSpeed,
          audioAutoPlay: ap.audioAutoPlay,
          highlightReading: ap.highlightReading,
          highContrast: ap.highContrast,
          focusOverlay: ap.focusOverlay,
        },
        { upsert: true, returnDocument: 'after' }
      );
    }

    let migratedAttempts = 0;
    for (const a of attempts) {
      const mStudentId = studentIdMap.get(a.studentId);
      const mLessonId = lessonIdMap.get(a.lessonId);
      const mQuestionId = questionIdMap.get(a.questionId);
      if (!mStudentId || !mLessonId || !mQuestionId) continue;

      const exists = await AttemptModel.findOne({
        studentId: mStudentId,
        questionId: mQuestionId,
        timestamp: a.timestamp,
      });
      if (!exists) {
        await AttemptModel.create({
          studentId: mStudentId,
          lessonId: mLessonId,
          questionId: mQuestionId,
          chosenOption: a.chosenOption,
          isCorrect: a.isCorrect,
          responseTimeMs: a.responseTimeMs,
          modalityUsed: a.modalityUsed,
          hintUsed: a.hintUsed,
          retryCount: a.retryCount,
          engineType: a.engineType,
          timestamp: a.timestamp,
        });
        migratedAttempts++;
      }
    }

    let migratedRecs = 0;
    for (const r of recommendations) {
      const mStudentId = studentIdMap.get(r.studentId);
      if (!mStudentId) continue;
      const recDoc = await RecommendationModel.create({
        studentId: mStudentId,
        targetDifficulty: r.targetDifficulty,
        targetModality: r.targetModality,
        targetPacing: r.targetPacing,
        targetFeedback: r.targetFeedback,
        engineType: r.engineType,
        confidence: r.confidence,
      });
      if (r.explanation) {
        await RecommendationExplanationModel.create({
          recommendationId: recDoc._id,
          featureImportances: JSON.parse(r.explanation.featureImportances || '{}'),
          shapValues: JSON.parse(r.explanation.SHAPValues || '{}'),
          naturalLanguageReasoning: r.explanation.naturalLanguageReasoning,
          whatWasRecommended: `${r.targetModality} at ${r.targetDifficulty}`,
          whyRecommended: r.explanation.naturalLanguageReasoning,
          observedData: JSON.parse(r.explanation.observedData || '{}'),
          modelConfidence: r.explanation.modelConfidence,
          shapAvailable: true,
        });
      }
      migratedRecs++;
    }

    let migratedExp = 0;
    if ((await ExperimentSessionModel.countDocuments({})) === 0) {
      for (const es of expSessions) {
        const mStudentId = studentIdMap.get(es.studentId);
        if (!mStudentId) continue;
        await ExperimentSessionModel.create({
          studentId: mStudentId,
          anonymizedParticipantId: `ANON-MIG-${String(migratedExp + 1).padStart(4, '0')}`,
          engineType: es.engineType,
          learningGain: es.learningGain,
          accuracyDelta: es.accuracyDelta,
          comprehensionDelta: es.comprehensionDelta,
          completionTimeMs: es.completionTimeMs,
          isDemoData: true,
          timestamp: es.timestamp,
        });
        migratedExp++;
      }
    }

    for (const log of aiLogs) {
      const mStudentId = studentIdMap.get(log.studentId);
      await AIInteractionModel.create({
        studentId: mStudentId || null,
        promptType: (log.promptType as any) || 'SIMPLIFY_TEXT',
        promptVersion: 'legacy-sqlite',
        inputContent: log.inputContent,
        outputContent: log.outputContent,
        modelUsed: log.modelUsed,
        provider: 'fallback',
        timestamp: log.timestamp,
      });
    }

    await AuditLogModel.create({
      actorRole: 'SYSTEM',
      action: 'SQLITE_TO_MONGO_MIGRATION',
      targetCollection: 'adaptlearn_ai',
      metadata: {
        users: users.length,
        courses: courses.length,
        attempts: migratedAttempts,
        recommendations: migratedRecs,
        experimentSessions: migratedExp,
      },
      status: 'SUCCESS',
    });

    console.log(
      `✅ Migrated SQLite -> MongoDB: ${users.length} users, ${courses.length} courses, ${migratedAttempts} attempts, ${migratedRecs} recs, ${migratedExp} experiment sessions.`
    );
    return {
      migrated: true,
      users: users.length,
      courses: courses.length,
      attempts: migratedAttempts,
      recommendations: migratedRecs,
      experimentSessions: migratedExp,
    };
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  migrateSqliteToMongo()
    .then(() => disconnectMongo())
    .then(() => process.exit(0))
    .catch(async (err) => {
      console.error('❌ SQLite migration failed:', err);
      await disconnectMongo();
      process.exit(1);
    });
}

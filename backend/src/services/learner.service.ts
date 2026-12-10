import { withOptionalTransaction } from '../config/mongo';
import {
  StudentProfileModel,
  LearnerStateModel,
  AccessibilityPreferenceModel,
  AttemptModel,
  ReadingSessionModel,
  LessonModel,
  QuestionModel,
  RecommendationModel,
  RecommendationExplanationModel,
  UserModel,
} from '../models';
import { isValidObjectId, notDeleted } from '../utils/mongoHelpers';
import { recordAuditLog } from '../utils/audit';
import { BadRequestError, NotFoundError } from '../middleware/error.middleware';

export class LearnerService {
  static async resolveStudentProfile(studentOrUserId: string) {
    if (!isValidObjectId(studentOrUserId)) {
      throw new BadRequestError(`Invalid student identifier: ${studentOrUserId}`);
    }

    const profile = await StudentProfileModel.findOne({
      $or: [{ _id: studentOrUserId }, { userId: studentOrUserId }],
      ...notDeleted,
    });

    if (!profile) {
      throw new NotFoundError('Student profile not found');
    }
    return profile;
  }

  static async getLearnerState(studentOrUserId: string) {
    const profile = await this.resolveStudentProfile(studentOrUserId);
    let state = await LearnerStateModel.findOne({ studentId: profile._id });
    if (!state) {
      state = await LearnerStateModel.create({ studentId: profile._id });
    }
    return state;
  }

  static async updateStreakAndAchievements(studentProfileId: any, session?: any) {
    const profile = await StudentProfileModel.findById(studentProfileId).session(session || null);
    if (!profile) return;

    const now = new Date();
    const todayKey = now.toISOString().slice(0, 10);
    const lastKey = profile.lastLearningDate
      ? new Date(profile.lastLearningDate).toISOString().slice(0, 10)
      : null;

    if (!lastKey) {
      profile.currentStreakDays = 1;
    } else if (lastKey !== todayKey) {
      const yesterday = new Date(now.getTime() - 86400000).toISOString().slice(0, 10);
      profile.currentStreakDays = lastKey === yesterday ? profile.currentStreakDays + 1 : 1;
    }

    profile.longestStreakDays = Math.max(profile.longestStreakDays, profile.currentStreakDays);
    profile.lastLearningDate = now;

    // Award verified milestones without duplicates
    const existingCodes = new Set(profile.achievements.map((a: any) => a.code));
    const sessionsCount = await ReadingSessionModel.countDocuments({ studentId: profile._id }).session(
      session || null
    );
    const attemptsCount = await AttemptModel.countDocuments({ studentId: profile._id }).session(
      session || null
    );

    const addBadge = (code: string, title: string) => {
      if (!existingCodes.has(code) && profile.achievements.length < 50) {
        profile.achievements.push({ code, title, earnedAt: now });
        existingCodes.add(code);
      }
    };

    if (sessionsCount >= 1) addBadge('FIRST_READING_SESSION', 'First Reading Session');
    if (attemptsCount >= 3) addBadge('COMPREHENSION_BUILDER', 'Comprehension Builder');
    if (profile.currentStreakDays >= 3) addBadge('THREE_DAY_STREAK', '3-Day Learning Streak');
    if (profile.currentStreakDays >= 7) addBadge('SEVEN_DAY_STREAK', '7-Day Reading Champion');

    await profile.save({ session: session || undefined });
    return profile;
  }

  static async getStudentPortalOverview(studentOrUserId: string) {
    const profile = await this.resolveStudentProfile(studentOrUserId);
    const user = await UserModel.findById(profile.userId)
      .select('name email role consentAccepted guardianConsentVerified')
      .lean();

    const [
      learnerState,
      accessibility,
      recentSessions,
      recentAttempts,
      completedSessions,
      latestRec,
      allLessons,
    ] = await Promise.all([
      this.getLearnerState(profile._id.toString()),
      AccessibilityPreferenceModel.findOne({ studentId: profile._id }).lean(),
      ReadingSessionModel.find({ studentId: profile._id })
        .sort({ startedAt: -1 })
        .limit(10)
        .populate('lessonId', 'title slug difficulty')
        .lean(),
      AttemptModel.find({ studentId: profile._id })
        .sort({ timestamp: -1 })
        .limit(15)
        .populate('lessonId', 'title slug')
        .lean(),
      ReadingSessionModel.find({ studentId: profile._id, completed: true }).select('lessonId').lean(),
      RecommendationModel.findOne({ studentId: profile._id }).sort({ createdAt: -1 }).lean(),
      LessonModel.find({ ...notDeleted }).sort({ order: 1 }).populate('courseId', 'title category icon').lean(),
    ]);

    let latestExplanation: any = null;
    if (latestRec) {
      latestExplanation = await RecommendationExplanationModel.findOne({
        recommendationId: latestRec._id,
      }).lean();
    }

    const completedLessonIds = Array.from(
      new Set(completedSessions.map((s: any) => s.lessonId?.toString()).filter(Boolean))
    );

    // Recommend next uncompleted lesson matching target difficulty
    const targetDifficulty = latestRec?.targetDifficulty || learnerState.currentDifficulty;
    const uncompleted = allLessons.filter(
      (l: any) => !completedLessonIds.includes(l._id.toString())
    );
    const recommendedLesson =
      uncompleted.find((l: any) => l.difficulty === targetDifficulty) || uncompleted[0] || allLessons[0] || null;

    // Daily goal minutes from today's reading sessions
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const todaySeconds = recentSessions
      .filter((s: any) => new Date(s.startedAt) >= startOfToday)
      .reduce((acc: number, s: any) => acc + (s.durationSeconds || 0), 0);

    return {
      student: {
        id: profile._id.toString(),
        userId: profile.userId.toString(),
        name: user?.name || 'Learner',
        email: user?.email,
        age: profile.age,
        gradeLevel: profile.gradeLevel,
        readingLevel: profile.readingLevel,
        dyslexiaSeverity: profile.dyslexiaSeverity,
        dailyGoalMinutes: profile.dailyGoalMinutes,
        todayMinutesCompleted: Math.round((todaySeconds / 60) * 10) / 10,
        weeklyChapterGoal: profile.weeklyChapterGoal,
        currentStreakDays: profile.currentStreakDays,
        longestStreakDays: profile.longestStreakDays,
        achievements: profile.achievements,
        speechRecognitionConsent: profile.speechRecognitionConsent,
        researchConsentOptIn: profile.researchConsentOptIn,
      },
      learnerState,
      accessibility,
      completedLessonIds,
      recommendedLesson,
      recommendation: latestRec
        ? {
            ...latestRec,
            difficulty: latestRec.targetDifficulty,
            modality: latestRec.targetModality,
            pacing: latestRec.targetPacing,
            feedbackStrategy: latestRec.targetFeedback,
            explanation: latestExplanation,
          }
        : null,
      recentSessions,
      recentAttempts,
    };
  }

  static async resolveLessonAndQuestion(lessonIdOrSlug: string, questionId?: string) {
    let lesson = null;
    if (isValidObjectId(lessonIdOrSlug)) {
      lesson = await LessonModel.findOne({ _id: lessonIdOrSlug, ...notDeleted });
    }
    if (!lesson) {
      lesson = await LessonModel.findOne({ slug: lessonIdOrSlug.toLowerCase(), ...notDeleted });
    }
    if (!lesson) {
      throw new NotFoundError(`Lesson '${lessonIdOrSlug}' not found`);
    }

    let question = null;
    if (questionId) {
      if (isValidObjectId(questionId)) {
        question = await QuestionModel.findOne({ _id: questionId, ...notDeleted });
      }
      if (!question) {
        question = await QuestionModel.findOne({ lessonId: lesson._id, ...notDeleted });
      }
      if (!question) {
        throw new NotFoundError(`Question '${questionId}' not found for lesson`);
      }
    }

    return { lesson, question };
  }

  static async recordAttemptAndUpdateState(data: {
    studentId: string;
    lessonId: string;
    questionId: string;
    chosenOption: number;
    isCorrect: boolean;
    responseTimeMs: number;
    modalityUsed: 'TEXT' | 'AUDIO' | 'AUDIO_TEXT' | 'HIGHLIGHTED_TEXT';
    hintUsed: boolean;
    retryCount: number;
    engineType: 'NON_ADAPTIVE' | 'RULE_BASED' | 'ML_ADAPTIVE';
  }) {
    const profile = await this.resolveStudentProfile(data.studentId);
    const { lesson, question } = await this.resolveLessonAndQuestion(data.lessonId, data.questionId);
    if (!question) throw new NotFoundError('Question not found');

    return withOptionalTransaction(async (session) => {
      const [attempt] = await AttemptModel.create(
        [
          {
            studentId: profile._id,
            lessonId: lesson._id,
            questionId: question._id,
            chosenOption: data.chosenOption,
            isCorrect: data.isCorrect,
            responseTimeMs: data.responseTimeMs,
            modalityUsed: data.modalityUsed,
            hintUsed: data.hintUsed,
            retryCount: data.retryCount,
            engineType: data.engineType,
            timestamp: new Date(),
          },
        ],
        { session }
      );

      let currentState = await LearnerStateModel.findOne({ studentId: profile._id }).session(
        session || null
      );
      if (!currentState) {
        [currentState] = await LearnerStateModel.create([{ studentId: profile._id }], { session });
      }

      const alpha = 0.25;
      const newCorrect = data.isCorrect ? 100 : 0;

      const updatedAccuracy = (1 - alpha) * currentState.readingAccuracy + alpha * newCorrect;
      const updatedComprehension =
        (1 - alpha) * currentState.comprehensionScore + alpha * (data.isCorrect ? 95 : 40);
      const updatedResponseTime =
        (1 - alpha) * currentState.averageResponseTime + alpha * data.responseTimeMs;
      const updatedErrorRate =
        (1 - alpha) * currentState.errorRate + alpha * (data.isCorrect ? 0.05 : 0.75);

      let updatedAudioPerf = currentState.audioPerformance;
      let updatedTextPerf = currentState.textPerformance;

      if (data.modalityUsed.includes('AUDIO')) {
        updatedAudioPerf = (1 - alpha) * currentState.audioPerformance + alpha * newCorrect;
      } else {
        updatedTextPerf = (1 - alpha) * currentState.textPerformance + alpha * newCorrect;
      }

      const trend =
        updatedAccuracy > currentState.readingAccuracy + 0.5
          ? 'IMPROVING'
          : updatedAccuracy < currentState.readingAccuracy - 0.5
          ? 'DECLINING'
          : 'STABLE';

      const updatedState = await LearnerStateModel.findOneAndUpdate(
        { studentId: profile._id },
        {
          $set: {
            readingAccuracy: Math.round(updatedAccuracy * 10) / 10,
            comprehensionScore: Math.round(updatedComprehension * 10) / 10,
            averageResponseTime: Math.round(updatedResponseTime),
            errorRate: Math.round(updatedErrorRate * 100) / 100,
            audioPerformance: Math.round(updatedAudioPerf * 10) / 10,
            textPerformance: Math.round(updatedTextPerf * 10) / 10,
            recentPerformanceTrend: trend,
            engagementScore: Math.min(100, Math.round((currentState.engagementScore + 0.5) * 10) / 10),
          },
          $inc: { attemptHistoryCount: 1 },
        },
        { returnDocument: 'after', session }
      );

      await this.updateStreakAndAchievements(profile._id, session);
      return { attempt, updatedState };
    });
  }

  static async recordReadingSession(data: {
    studentId: string;
    lessonId: string;
    modalityUsed?: 'TEXT' | 'AUDIO' | 'AUDIO_TEXT' | 'HIGHLIGHTED_TEXT';
    readingSpeed?: number;
    pageTint?: string;
    simplifiedModeUsed?: boolean;
    lineFocusUsed?: boolean;
    durationSeconds?: number;
    wordsTotal?: number;
    wordsMatched?: number;
    oralAccuracy?: number;
    wordsPerMinute?: number;
    missedWords?: string[];
    speechConsentGiven?: boolean;
    completed?: boolean;
  }) {
    const profile = await this.resolveStudentProfile(data.studentId);
    const { lesson } = await this.resolveLessonAndQuestion(data.lessonId);

    const hasOralMetrics = data.oralAccuracy !== undefined;
    if (hasOralMetrics && !data.speechConsentGiven && !profile.speechRecognitionConsent) {
      throw new BadRequestError(
        'Informed speech-recognition consent must be granted before recording oral reading metrics'
      );
    }

    const sessionRecord = await withOptionalTransaction(async (session) => {
      const [createdSession] = await ReadingSessionModel.create(
        [
          {
            studentId: profile._id,
            lessonId: lesson._id,
            modalityUsed: data.modalityUsed || 'AUDIO_TEXT',
            readingSpeed: data.readingSpeed ?? 1.0,
            pageTint: data.pageTint || 'cream',
            simplifiedModeUsed: Boolean(data.simplifiedModeUsed),
            lineFocusUsed: Boolean(data.lineFocusUsed),
            durationSeconds: data.durationSeconds ?? 0,
            wordsTotal: data.wordsTotal ?? 0,
            wordsMatched: data.wordsMatched ?? 0,
            oralAccuracy: hasOralMetrics ? data.oralAccuracy : null,
            wordsPerMinute: data.wordsPerMinute ?? null,
            missedWords: (data.missedWords || []).slice(0, 50),
            speechConsentGiven: Boolean(data.speechConsentGiven || profile.speechRecognitionConsent),
            audioUploaded: false, // Never store or upload raw child audio
            completed: Boolean(data.completed),
            startedAt: new Date(Date.now() - (data.durationSeconds || 0) * 1000),
            endedAt: new Date(),
          },
        ],
        { session }
      );

      let currentState = await LearnerStateModel.findOne({ studentId: profile._id }).session(
        session || null
      );
      if (!currentState) {
        [currentState] = await LearnerStateModel.create([{ studentId: profile._id }], { session });
      }

      const updateFields: Record<string, unknown> = {};
      if (typeof data.oralAccuracy === 'number') {
        const alpha = 0.35;
        const updatedAccuracy = (1 - alpha) * currentState.readingAccuracy + alpha * data.oralAccuracy;
        updateFields.readingAccuracy = Math.round(updatedAccuracy * 10) / 10;
        updateFields.recentPerformanceTrend =
          updatedAccuracy >= currentState.readingAccuracy ? 'IMPROVING' : 'DECLINING';
        if ((data.modalityUsed || 'AUDIO_TEXT').includes('AUDIO')) {
          updateFields.audioPerformance =
            Math.round(Math.min(100, (1 - 0.25) * currentState.audioPerformance + 0.25 * data.oralAccuracy) * 10) / 10;
        }
      }

      const updatedState = await LearnerStateModel.findOneAndUpdate(
        { studentId: profile._id },
        {
          ...(Object.keys(updateFields).length > 0 ? { $set: updateFields } : {}),
          $inc: { readingSessionCount: 1 },
        },
        { returnDocument: 'after', session }
      );

      await this.updateStreakAndAchievements(profile._id, session);
      return { readingSession: createdSession, updatedState };
    });

    if (hasOralMetrics) {
      await recordAuditLog({
        actorUserId: profile.userId.toString(),
        actorRole: 'STUDENT',
        action: 'ORAL_READING_METRICS_RECORDED',
        targetCollection: 'reading_sessions',
        targetId: sessionRecord.readingSession._id.toString(),
        metadata: {
          oralAccuracy: data.oralAccuracy,
          wordsPerMinute: data.wordsPerMinute,
          audioUploaded: false,
        },
      });
    }

    return sessionRecord;
  }

  static async recordReadingFluency(
    studentId: string,
    measuredAccuracy: number,
    wordsPerMinute: number = 75,
    lessonId: string = 'lesson-1',
    speechConsentGiven: boolean = true
  ) {
    const { updatedState } = await this.recordReadingSession({
      studentId,
      lessonId,
      oralAccuracy: measuredAccuracy,
      wordsPerMinute,
      speechConsentGiven,
      completed: true,
    });

    return {
      status: 'success',
      studentId,
      measuredAccuracy,
      wordsPerMinute,
      updatedState,
    };
  }
}

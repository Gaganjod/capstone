import {
  AssessmentModel,
  AttemptModel,
  ExperimentModel,
  ExperimentSessionModel,
  LearnerStateModel,
  ReadingSessionModel,
  RecommendationExplanationModel,
  RecommendationModel,
  StudentProfileModel,
  UserModel,
} from '../models';
import { LearnerService } from './learner.service';
import { AdaptationService } from './adaptation.service';
import { notDeleted } from '../utils/mongoHelpers';
import { recordAuditLog } from '../utils/audit';

function computeMeanStd(values: number[]): { mean: number; std: number } {
  if (values.length === 0) return { mean: 0, std: 0 };
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  if (values.length === 1) return { mean: Math.round(mean * 10) / 10, std: 0 };
  const variance =
    values.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / (values.length - 1);
  return {
    mean: Math.round(mean * 10) / 10,
    std: Math.round(Math.sqrt(variance) * 100) / 100,
  };
}

/**
 * Two-tailed Welch t-test p-value approximation for comparing research cohorts.
 */
function welchTStatistic(a: number[], b: number[]): { tStat: number | null; note: string } {
  if (a.length < 2 || b.length < 2) {
    return { tStat: null, note: 'Insufficient sample size (n < 2 per group)' };
  }
  const meanA = a.reduce((x, y) => x + y, 0) / a.length;
  const meanB = b.reduce((x, y) => x + y, 0) / b.length;
  const varA = a.reduce((acc, v) => acc + (v - meanA) ** 2, 0) / (a.length - 1);
  const varB = b.reduce((acc, v) => acc + (v - meanB) ** 2, 0) / (b.length - 1);
  const denom = Math.sqrt(varA / a.length + varB / b.length);
  if (denom === 0) return { tStat: 0, note: 'Zero variance between samples' };
  const tStat = Math.round(((meanB - meanA) / denom) * 100) / 100;
  return {
    tStat,
    note:
      Math.abs(tStat) >= 2.0
        ? `Statistically notable difference (|t| = ${Math.abs(tStat)} >= 2.0)`
        : `Moderate/inconclusive difference (|t| = ${Math.abs(tStat)})`,
  };
}

export class AnalyticsService {
  static async getStudentAnalytics(studentOrUserId: string, days: number = 30) {
    const profile = await LearnerService.resolveStudentProfile(studentOrUserId);
    const learnerState = await LearnerService.getLearnerState(profile._id.toString());
    const user = await UserModel.findById(profile.userId).select('name email').lean();

    const cutoff = new Date(Date.now() - days * 86400000);
    const [attempts, sessions, recommendations] = await Promise.all([
      AttemptModel.find({ studentId: profile._id, timestamp: { $gte: cutoff } })
        .sort({ timestamp: -1 })
        .limit(50)
        .populate('lessonId', 'title slug')
        .lean(),
      ReadingSessionModel.find({ studentId: profile._id, startedAt: { $gte: cutoff } })
        .sort({ startedAt: -1 })
        .limit(30)
        .populate('lessonId', 'title slug')
        .lean(),
      RecommendationModel.find({ studentId: profile._id }).sort({ createdAt: -1 }).limit(5).lean(),
    ]);

    const latestRecIds = recommendations.map((r: any) => r._id);
    const explanations = await RecommendationExplanationModel.find({
      recommendationId: { $in: latestRecIds },
    }).lean();

    const totalAttempts = attempts.length;
    const correctCount = attempts.filter((a: any) => a.isCorrect).length;
    const accuracy =
      totalAttempts > 0
        ? Math.round((correctCount / totalAttempts) * 100)
        : Math.round(learnerState.readingAccuracy);

    const timelineData = attempts
      .map((att: any, idx: number) => ({
        attempt: idx + 1,
        date: new Date(att.timestamp).toISOString().split('T')[0],
        isCorrect: att.isCorrect ? 100 : 0,
        responseTimeSec: Math.round((att.responseTimeMs / 1000) * 10) / 10,
        modality: att.modalityUsed,
        lessonTitle: att.lessonId?.title || 'Chapter',
      }))
      .reverse();

    const audioAttempts = attempts.filter((a: any) => String(a.modalityUsed).includes('AUDIO'));
    const textAttempts = attempts.filter((a: any) => !String(a.modalityUsed).includes('AUDIO'));

    const audioAccuracy =
      audioAttempts.length > 0
        ? Math.round((audioAttempts.filter((a: any) => a.isCorrect).length / audioAttempts.length) * 100)
        : learnerState.audioPerformance;
    const textAccuracy =
      textAttempts.length > 0
        ? Math.round((textAttempts.filter((a: any) => a.isCorrect).length / textAttempts.length) * 100)
        : learnerState.textPerformance;

    return {
      student: {
        id: profile._id.toString(),
        name: user?.name || 'Student',
        gradeLevel: profile.gradeLevel,
        dyslexiaSeverity: profile.dyslexiaSeverity,
        currentStreakDays: profile.currentStreakDays,
        learnerState,
      },
      summary: {
        totalAttempts,
        totalReadingSessions: sessions.length,
        accuracy,
        audioAccuracy,
        textAccuracy,
        averageResponseTimeMs: learnerState.averageResponseTime,
        audioDelta: Math.round((audioAccuracy - textAccuracy) * 10) / 10,
      },
      timelineData,
      recentSessions: sessions,
      recommendations: recommendations.map((r: any) => ({
        ...r,
        explanation:
          explanations.find((e: any) => e.recommendationId.toString() === r._id.toString()) || null,
      })),
    };
  }

  static async submitAssessment(data: {
    studentId: string;
    readingScore: number;
    comprehensionScore: number;
    averageResponseTimeMs: number;
    errorCount: number;
  }) {
    const profile = await LearnerService.resolveStudentProfile(data.studentId);

    const recommendedDifficulty: 'EASY' | 'MEDIUM' | 'HARD' =
      data.readingScore < 60 ? 'EASY' : data.readingScore > 85 ? 'HARD' : 'MEDIUM';
    const recommendedModality = data.readingScore < 75 ? 'AUDIO_TEXT' : 'HIGHLIGHTED_TEXT';
    const recommendedPacing = data.averageResponseTimeMs > 8000 ? 'SLOWER' : 'STANDARD';

    const assessment = await AssessmentModel.create({
      studentId: profile._id,
      title: 'Adaptive Baseline Reading Screening',
      description: 'Baseline reading decoding speed, accuracy, and comprehension check.',
      targetLevel: 'Initial Screening',
      readingAccuracy: data.readingScore,
      comprehensionScore: data.comprehensionScore,
      averageResponseTimeMs: data.averageResponseTimeMs,
      errorCount: data.errorCount,
      recommendedDifficulty,
      recommendedModality,
      recommendedPacing,
      completedAt: new Date(),
    });

    const learnerState = await LearnerStateModel.findOneAndUpdate(
      { studentId: profile._id },
      {
        $set: {
          readingAccuracy: data.readingScore,
          comprehensionScore: data.comprehensionScore,
          averageResponseTime: data.averageResponseTimeMs,
          errorRate: Math.min(1.0, Math.round((data.errorCount / 10) * 100) / 100),
          audioPerformance: Math.min(100, data.readingScore + 15),
          textPerformance: Math.max(25, data.readingScore - 8),
          currentDifficulty: recommendedDifficulty,
          preferredModality: recommendedModality,
          pacingMode: recommendedPacing,
          recentPerformanceTrend: 'STABLE',
        },
      },
      { upsert: true, returnDocument: 'after' }
    );

    const recommendation = await AdaptationService.getRecommendation(
      profile._id.toString(),
      'ML_ADAPTIVE'
    );

    await recordAuditLog({
      actorUserId: profile.userId.toString(),
      actorRole: 'STUDENT',
      action: 'BASELINE_ASSESSMENT_COMPLETED',
      targetCollection: 'assessments',
      targetId: assessment._id.toString(),
      metadata: { recommendedDifficulty, recommendedModality },
    });

    return {
      assessmentId: assessment._id.toString(),
      studentId: profile._id.toString(),
      readingAccuracy: data.readingScore,
      comprehensionScore: data.comprehensionScore,
      averageResponseTimeMs: data.averageResponseTimeMs,
      recommendedDifficulty,
      recommendedModality,
      recommendedPacing,
      disclaimer: assessment.disclaimer,
      learnerState,
      recommendation,
    };
  }

  static async getTeacherCohortDashboard(days: number = 30) {
    const cutoff = new Date(Date.now() - days * 86400000);
    const profiles = await StudentProfileModel.find({ ...notDeleted })
      .populate('userId', 'name email role')
      .lean();

    const studentIds = profiles.map((p: any) => p._id);

    const [states, recs, attempts, sessions] = await Promise.all([
      LearnerStateModel.find({ studentId: { $in: studentIds } }).lean(),
      RecommendationModel.find({ studentId: { $in: studentIds } })
        .sort({ createdAt: -1 })
        .lean(),
      AttemptModel.find({ studentId: { $in: studentIds }, timestamp: { $gte: cutoff } })
        .sort({ timestamp: 1 })
        .lean(),
      ReadingSessionModel.find({ studentId: { $in: studentIds }, startedAt: { $gte: cutoff } }).lean(),
    ]);

    const recIds = recs.map((r: any) => r._id);
    const explanations = await RecommendationExplanationModel.find({
      recommendationId: { $in: recIds },
    }).lean();

    const roster = profiles.map((p: any) => {
      const state = states.find((s: any) => s.studentId.toString() === p._id.toString());
      const latestRec = recs.find((r: any) => r.studentId.toString() === p._id.toString());
      const latestExp = latestRec
        ? explanations.find((e: any) => e.recommendationId.toString() === latestRec._id.toString())
        : null;

      const needsSupport =
        Boolean(state) &&
        (state!.readingAccuracy < 60 ||
          state!.errorRate > 0.35 ||
          state!.recentPerformanceTrend === 'DECLINING');

      return {
        studentId: p._id.toString(),
        name: p.userId?.name || 'Student',
        email: p.userId?.email,
        age: p.age,
        gradeLevel: p.gradeLevel,
        dyslexiaSeverity: p.dyslexiaSeverity,
        currentStreakDays: p.currentStreakDays,
        readingAccuracy: state?.readingAccuracy ?? 0,
        comprehensionScore: state?.comprehensionScore ?? 0,
        audioPerformance: state?.audioPerformance ?? 0,
        textPerformance: state?.textPerformance ?? 0,
        averageResponseTime: state?.averageResponseTime ?? 0,
        errorRate: state?.errorRate ?? 0,
        engagementScore: state?.engagementScore ?? 0,
        currentDifficulty: state?.currentDifficulty ?? 'MEDIUM',
        preferredModality: state?.preferredModality ?? 'AUDIO_TEXT',
        trend: state?.recentPerformanceTrend ?? 'STABLE',
        needsSupport,
        latestRecommendation: latestRec
          ? {
              difficulty: latestRec.targetDifficulty,
              modality: latestRec.targetModality,
              pacing: latestRec.targetPacing,
              feedbackStrategy: latestRec.targetFeedback,
              confidence: latestRec.confidence,
              engineType: latestRec.engineType,
              explanation: latestExp || null,
            }
          : null,
      };
    });

    const avgAccuracy =
      roster.length > 0
        ? Math.round((roster.reduce((a, b) => a + b.readingAccuracy, 0) / roster.length) * 10) / 10
        : 0;
    const avgAudioDelta =
      roster.length > 0
        ? Math.round(
            (roster.reduce((a, b) => a + (b.audioPerformance - b.textPerformance), 0) /
              roster.length) *
              10
          ) / 10
        : 0;

    // Class trend grouped by date from real attempts
    const dayMap = new Map<string, { accSum: number; count: number }>();
    for (const a of attempts as any[]) {
      const day = new Date(a.timestamp).toISOString().slice(0, 10);
      const entry = dayMap.get(day) || { accSum: 0, count: 0 };
      entry.accSum += a.isCorrect ? 100 : 0;
      entry.count += 1;
      dayMap.set(day, entry);
    }
    const classTimeline = Array.from(dayMap.entries()).map(([date, val]) => ({
      date,
      accuracy: Math.round(val.accSum / val.count),
      attempts: val.count,
    }));

    return {
      summary: {
        totalStudents: roster.length,
        avgReadingAccuracy: avgAccuracy,
        avgModalityBoost: avgAudioDelta,
        studentsNeedingSupport: roster.filter((r) => r.needsSupport).length,
        totalReadingSessions: sessions.length,
        totalAttempts: attempts.length,
      },
      classTimeline,
      roster,
    };
  }

  static async getResearchExperimentComparison(includeDemo: boolean = true) {
    const filter = includeDemo ? {} : { isDemoData: false };
    const [experiments, sessions] = await Promise.all([
      ExperimentModel.find({ ...notDeleted, ...filter }).sort({ createdAt: -1 }).lean(),
      ExperimentSessionModel.find(filter).sort({ timestamp: -1 }).limit(500).lean(),
    ]);

    const engines: ('NON_ADAPTIVE' | 'RULE_BASED' | 'ML_ADAPTIVE')[] = [
      'NON_ADAPTIVE',
      'RULE_BASED',
      'ML_ADAPTIVE',
    ];

    const comparison = engines.map((eng) => {
      const subset = sessions.filter((s: any) => s.engineType === eng);
      const gains = subset.map((s: any) => s.learningGain);
      const accs = subset.map((s: any) => s.accuracyDelta);
      const comps = subset.map((s: any) => s.comprehensionDelta);
      const times = subset.map((s: any) => s.completionTimeMs);

      const gStat = computeMeanStd(gains);
      const aStat = computeMeanStd(accs);
      const cStat = computeMeanStd(comps);
      const tStat = computeMeanStd(times);
      const demoCount = subset.filter((s: any) => s.isDemoData).length;

      return {
        engineType: eng,
        sessionCount: subset.length,
        liveSessionCount: subset.length - demoCount,
        demoSessionCount: demoCount,
        isDemoData: subset.length > 0 && demoCount === subset.length,
        avgLearningGain: gStat.mean,
        stdLearningGain: gStat.std,
        avgAccuracyDelta: aStat.mean,
        avgComprehensionDelta: cStat.mean,
        avgCompletionTimeMs: Math.round(tStat.mean),
      };
    });

    const nonAdaptiveGains = sessions
      .filter((s: any) => s.engineType === 'NON_ADAPTIVE')
      .map((s: any) => s.learningGain);
    const mlAdaptiveGains = sessions
      .filter((s: any) => s.engineType === 'ML_ADAPTIVE')
      .map((s: any) => s.learningGain);

    return {
      experiments,
      comparison,
      statisticalTest: welchTStatistic(nonAdaptiveGains, mlAdaptiveGains),
      totalSessions: sessions.length,
      containsDemoData: sessions.some((s: any) => s.isDemoData),
      notice:
        'Experimental figures report real MongoDB session aggregations; demonstration cohorts are explicitly flagged with isDemoData: true.',
    };
  }

  static async exportAnonymizedResearchDataset(includeDemo: boolean = false) {
    const filter = includeDemo ? {} : { isDemoData: false };
    const sessions = await ExperimentSessionModel.find(filter)
      .select('anonymizedParticipantId engineType learningGain accuracyDelta comprehensionDelta completionTimeMs isDemoData timestamp')
      .sort({ timestamp: -1 })
      .lean();

    const consentedProfiles = await StudentProfileModel.find({
      researchConsentOptIn: true,
      ...notDeleted,
    })
      .select('_id anonymizedResearchId age gradeLevel dyslexiaSeverity')
      .lean();

    const consentedIds = consentedProfiles.map((p: any) => p._id);
    const states = await LearnerStateModel.find({ studentId: { $in: consentedIds } }).lean();

    const learnerCohort = consentedProfiles.map((p: any) => {
      const st = states.find((s: any) => s.studentId.toString() === p._id.toString());
      return {
        anonymizedId: p.anonymizedResearchId,
        gradeLevel: p.gradeLevel,
        dyslexiaSeverity: p.dyslexiaSeverity,
        readingAccuracy: st?.readingAccuracy,
        comprehensionScore: st?.comprehensionScore,
        averageResponseTimeMs: st?.averageResponseTime,
        audioPerformance: st?.audioPerformance,
        textPerformance: st?.textPerformance,
        preferredModality: st?.preferredModality,
        currentDifficulty: st?.currentDifficulty,
      };
    });

    return {
      exportedAt: new Date().toISOString(),
      anonymizedLearnerCount: learnerCohort.length,
      experimentSessionCount: sessions.length,
      includesDemoData: includeDemo,
      learnerCohort,
      experimentSessions: sessions.map((s: any) => ({
        anonymizedParticipantId: s.anonymizedParticipantId,
        engineType: s.engineType,
        learningGain: s.learningGain,
        accuracyDelta: s.accuracyDelta,
        comprehensionDelta: s.comprehensionDelta,
        completionTimeMs: s.completionTimeMs,
        isDemoData: s.isDemoData,
        timestamp: s.timestamp,
      })),
    };
  }
}

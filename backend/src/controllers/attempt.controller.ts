import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import { LearnerService } from '../services/learner.service';
import { AdaptationService } from '../services/adaptation.service';
import { ExperimentSessionModel, ReadingSessionModel } from '../models';
import { formatPaginatedResult, parsePagination } from '../utils/mongoHelpers';

export class AttemptController {
  static createAttempt = asyncHandler(async (req: Request, res: Response) => {
    const result = await LearnerService.recordAttemptAndUpdateState(req.body);
    let recommendation = null;
    try {
      recommendation = await AdaptationService.getRecommendation(
        req.body.studentId,
        req.body.engineType || 'ML_ADAPTIVE'
      );
    } catch {
      recommendation = null;
    }
    res.status(201).json({ ...result, recommendation });
  });

  static createReadingSession = asyncHandler(async (req: Request, res: Response) => {
    const preProfile = await LearnerService.resolveStudentProfile(req.body.studentId);
    const preState = await LearnerService.getLearnerState(preProfile._id.toString());

    const result = await LearnerService.recordReadingSession(req.body);
    let recommendation = null;
    let recordedExperimentSession = null;

    const engineType = (req.body.engineType || 'ML_ADAPTIVE') as
      | 'NON_ADAPTIVE'
      | 'RULE_BASED'
      | 'ML_ADAPTIVE';

    try {
      recommendation = await AdaptationService.getRecommendation(preProfile._id.toString(), engineType);
    } catch {
      recommendation = null;
    }

    if (req.body.completed && preProfile.researchConsentOptIn) {
      const updatedState: any = result.updatedState || preState;
      const accuracyDelta =
        Math.round((Number(updatedState.readingAccuracy || 0) - Number(preState.readingAccuracy || 0)) * 10) / 10;
      const comprehensionDelta =
        Math.round((Number(updatedState.comprehensionScore || 0) - Number(preState.comprehensionScore || 0)) * 10) / 10;
      const learningGain =
        Math.round(((accuracyDelta + comprehensionDelta) / 2) * 10) / 10;

      recordedExperimentSession = await ExperimentSessionModel.create({
        studentId: preProfile._id,
        anonymizedParticipantId: preProfile.anonymizedResearchId,
        engineType,
        learningGain,
        accuracyDelta,
        comprehensionDelta,
        completionTimeMs: Math.max(1000, Math.round((Number(req.body.durationSeconds) || 30) * 1000)),
        isDemoData: false,
        timestamp: new Date(),
      });
    }

    res.status(201).json({
      ...result,
      recommendation,
      experimentSession: recordedExperimentSession,
    });
  });

  static listStudentReadingSessions = asyncHandler(async (req: Request, res: Response) => {
    const profile = await LearnerService.resolveStudentProfile(req.params.studentId);
    const { page, limit, skip } = parsePagination(req.query.page, req.query.limit);
    const [sessions, total] = await Promise.all([
      ReadingSessionModel.find({ studentId: profile._id })
        .sort({ startedAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('lessonId', 'title slug difficulty')
        .lean(),
      ReadingSessionModel.countDocuments({ studentId: profile._id }),
    ]);

    res.status(200).json(formatPaginatedResult(sessions, total, page, limit));
  });
}

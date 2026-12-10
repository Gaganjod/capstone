import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/error.middleware';
import { LearnerService } from '../services/learner.service';
import {
  AccessibilityPreferenceModel,
  LearnerStateModel,
  StudentProfileModel,
} from '../models';
import { formatPaginatedResult, notDeleted, parsePagination } from '../utils/mongoHelpers';

export class StudentController {
  static getAllStudents = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { page, limit, skip } = parsePagination(req.query.page, req.query.limit);
    const isResearcher = req.user?.role === 'RESEARCHER';
    const baseFilter = isResearcher
      ? { ...notDeleted, researchConsentOptIn: true }
      : { ...notDeleted };

    const [students, total] = await Promise.all([
      StudentProfileModel.find(baseFilter)
        .populate('userId', isResearcher ? 'role createdAt' : 'name email role createdAt')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      StudentProfileModel.countDocuments(baseFilter),
    ]);

    const ids = students.map((s: any) => s._id);
    const [states, prefs] = await Promise.all([
      LearnerStateModel.find({ studentId: { $in: ids } }).lean(),
      AccessibilityPreferenceModel.find({ studentId: { $in: ids } }).lean(),
    ]);

    const mapped = students.map((s: any) => ({
      id: s._id.toString(),
      ...(isResearcher
        ? { anonymizedResearchId: s.anonymizedResearchId }
        : {
            userId: s.userId?._id?.toString(),
            name: s.userId?.name,
            email: s.userId?.email,
          }),
      age: s.age,
      gradeLevel: s.gradeLevel,
      readingLevel: s.readingLevel,
      dyslexiaSeverity: s.dyslexiaSeverity,
      currentStreakDays: s.currentStreakDays,
      learnerState: states.find((st: any) => st.studentId.toString() === s._id.toString()) || null,
      accessibility: isResearcher
        ? undefined
        : prefs.find((p: any) => p.studentId.toString() === s._id.toString()) || null,
    }));

    // Return paginated object if page/limit explicitly queried, otherwise include full array under items + backward-compatible response shape when unpaginated?
    // Always return consistent paginated response `{ data, meta }` cleanly!
    res.status(200).json(formatPaginatedResult(mapped, total, page, limit));
  });

  static getStudentOverview = asyncHandler(async (req: Request, res: Response) => {
    const studentId = req.params.id || req.params.studentId;
    const data = await LearnerService.getStudentPortalOverview(studentId);
    res.status(200).json(data);
  });

  static getLearnerState = asyncHandler(async (req: Request, res: Response) => {
    const state = await LearnerService.getLearnerState(req.params.studentId);
    res.status(200).json(state);
  });

  static updateGoals = asyncHandler(async (req: Request, res: Response) => {
    const profile = await LearnerService.resolveStudentProfile(req.params.studentId);
    if (req.body.dailyGoalMinutes !== undefined) {
      profile.dailyGoalMinutes = req.body.dailyGoalMinutes;
    }
    if (req.body.weeklyChapterGoal !== undefined) {
      profile.weeklyChapterGoal = req.body.weeklyChapterGoal;
    }
    await profile.save();
    res.status(200).json({
      studentId: profile._id.toString(),
      dailyGoalMinutes: profile.dailyGoalMinutes,
      weeklyChapterGoal: profile.weeklyChapterGoal,
    });
  });

  static recordReadingAccuracy = asyncHandler(async (req: Request, res: Response) => {
    const { studentId } = req.params;
    const { readingAccuracy, wordsPerMinute, lessonId, speechConsentGiven } = req.body;
    const result = await LearnerService.recordReadingFluency(
      studentId,
      Number(readingAccuracy),
      Number(wordsPerMinute) || 75,
      lessonId || 'lesson-1',
      speechConsentGiven ?? true
    );
    res.status(200).json(result);
  });
}

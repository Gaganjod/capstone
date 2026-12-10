import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { asyncHandler, NotFoundError } from '../middleware/error.middleware';
import { CourseModel, LearnerStateModel, LessonModel, QuestionModel } from '../models';
import { LearnerService } from '../services/learner.service';
import { AIService } from '../services/ai.service';
import { predictReadability } from '../services/mlService';
import { formatPaginatedResult, isValidObjectId, notDeleted, parsePagination } from '../utils/mongoHelpers';
import { recordAuditLog } from '../utils/audit';

export class LessonController {
  static getAllCourses = asyncHandler(async (req: Request, res: Response) => {
    const { page, limit, skip } = parsePagination(req.query.page, req.query.limit);
    const query = { ...notDeleted, isPublished: true };
    const [courses, total] = await Promise.all([
      CourseModel.find(query).sort({ createdAt: 1 }).skip(skip).limit(limit).lean(),
      CourseModel.countDocuments(query),
    ]);

    const lessons = await LessonModel.find({
      courseId: { $in: courses.map((c: any) => c._id) },
      ...notDeleted,
    })
      .sort({ order: 1 })
      .lean();

    const mapped = courses.map((c: any) => ({
      ...c,
      id: c._id.toString(),
      lessons: lessons
        .filter((l: any) => l.courseId.toString() === c._id.toString())
        .map((l: any) => ({ ...l, id: l._id.toString() })),
    }));

    res.status(200).json(formatPaginatedResult(mapped, total, page, limit));
  });

  static getAllLessons = asyncHandler(async (req: Request, res: Response) => {
    const { page, limit, skip } = parsePagination(req.query.page, req.query.limit, 100);
    const filter: Record<string, unknown> = { ...notDeleted };

    if (req.query.difficulty) {
      filter.difficulty = String(req.query.difficulty).toUpperCase();
    }
    if (req.query.isAIGenerated !== undefined) {
      filter.isAIGenerated = req.query.isAIGenerated === 'true';
    }
    if (req.query.search) {
      const q = String(req.query.search).trim();
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { summary: { $regex: q, $options: 'i' } },
      ];
    }

    const [lessons, total] = await Promise.all([
      LessonModel.find(filter)
        .populate('courseId', 'title category icon slug')
        .sort({ order: 1, createdAt: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      LessonModel.countDocuments(filter),
    ]);

    const lessonIds = lessons.map((l: any) => l._id);
    const questions = await QuestionModel.find({
      lessonId: { $in: lessonIds },
      ...notDeleted,
    }).lean();

    const mapped = await Promise.all(
      lessons.map(async (l: any) => {
        const currentQs = questions
          .filter((q: any) => q.lessonId.toString() === l._id.toString())
          .map((q: any) => ({ ...q, id: q._id.toString() }));
        const ensuredQs =
          currentQs.length < 5
            ? await AIService.ensureLessonHasMinimumQuestions(l, currentQs, 5)
            : currentQs;
        return {
          ...l,
          id: l._id.toString(),
          course: l.courseId
            ? {
                id: l.courseId._id?.toString(),
                title: l.courseId.title,
                category: l.courseId.category,
                icon: l.courseId.icon,
              }
            : undefined,
          questions: ensuredQs,
        };
      })
    );

    res.status(200).json(formatPaginatedResult(mapped, total, page, limit));
  });

  static getLessonById = asyncHandler(async (req: Request, res: Response) => {
    const rawId = req.params.id.trim();
    let lesson: any = null;

    if (isValidObjectId(rawId)) {
      lesson = await LessonModel.findOne({ _id: rawId, ...notDeleted })
        .populate('courseId', 'title category icon slug')
        .lean();
    }
    if (!lesson) {
      lesson = await LessonModel.findOne({ slug: rawId.toLowerCase(), ...notDeleted })
        .populate('courseId', 'title category icon slug')
        .lean();
    }
    if (!lesson) {
      const orderMatch = rawId.match(/^(?:lesson|chapter)-?(\d+)$/i);
      if (orderMatch) {
        lesson = await LessonModel.findOne({
          order: parseInt(orderMatch[1], 10),
          ...notDeleted,
        })
          .populate('courseId', 'title category icon slug')
          .lean();
      }
    }

    if (!lesson) {
      throw new NotFoundError(`Lesson '${rawId}' not found`);
    }

    let targetDifficulty = req.query.difficulty
      ? String(req.query.difficulty).toUpperCase()
      : undefined;

    if (!targetDifficulty && req.query.studentId) {
      try {
        const profile = await LearnerService.resolveStudentProfile(String(req.query.studentId));
        const ls = await LearnerStateModel.findOne({ studentId: profile._id }).lean();
        if (ls?.currentDifficulty) targetDifficulty = ls.currentDifficulty;
      } catch {
        // Ignore invalid optional studentId query param
      }
    }

    let questions = await QuestionModel.find({ lessonId: lesson._id, ...notDeleted }).lean();
    questions = await AIService.ensureLessonHasMinimumQuestions(lesson, questions, 5);
    if (targetDifficulty) {
      const matched = questions.filter((q: any) => q.difficulty === targetDifficulty);
      const others = questions.filter((q: any) => q.difficulty !== targetDifficulty);
      questions = [...matched, ...others];
    }

    res.status(200).json({
      ...lesson,
      id: lesson._id.toString(),
      course: lesson.courseId
        ? {
            id: lesson.courseId._id?.toString(),
            title: lesson.courseId.title,
            category: lesson.courseId.category,
            icon: lesson.courseId.icon,
          }
        : undefined,
      targetDifficulty: targetDifficulty || lesson.difficulty,
      questions: questions.map((q: any) => ({ ...q, id: q._id.toString() })),
    });
  });

  static createLesson = asyncHandler(async (req: AuthRequest, res: Response) => {
    const {
      courseId,
      title,
      summary,
      content,
      simplifiedContent,
      vocabularyGlossary,
      difficulty,
      order,
      questions,
    } = req.body;

    let courseDoc = courseId && isValidObjectId(courseId) ? await CourseModel.findById(courseId) : null;
    if (!courseDoc) {
      courseDoc = await CourseModel.findOne({ ...notDeleted });
    }
    if (!courseDoc) {
      throw new NotFoundError('No course available for lesson assignment');
    }

    const total = await LessonModel.countDocuments({});
    const lessonOrder = order || total + 1;
    const slug = `lesson-${lessonOrder}-${Date.now().toString(36)}`;
    const readability = await predictReadability(content);

    const lesson = await LessonModel.create({
      courseId: courseDoc._id,
      slug,
      title,
      summary,
      content,
      simplifiedContent: simplifiedContent || content,
      vocabularyGlossary: vocabularyGlossary || [],
      difficulty: difficulty || readability.suggested_difficulty || 'MEDIUM',
      estimatedReadabilityScore: readability.predicted_bt_easiness ?? null,
      order: lessonOrder,
      createdByUserId: req.user?.id || null,
    });

    const normalizedQuestions = AIService.ensureMinimumQuestions(
      Array.isArray(questions) ? questions : [],
      {
        lessonText: content,
        lessonTitle: title,
        difficulty: lesson.difficulty,
        vocabularyGlossary,
      },
      5
    );
    const createdQuestions = await QuestionModel.insertMany(
      normalizedQuestions.map((q: any) => ({
        lessonId: lesson._id,
        questionText: q.questionText,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        simplifiedExplanation: q.simplifiedExplanation || q.explanation,
        difficulty: q.difficulty || difficulty || 'MEDIUM',
        concept: q.concept || 'Reading Comprehension',
      }))
    );

    await recordAuditLog({
      actorUserId: req.user?.id || null,
      actorRole: req.user?.role || 'TEACHER',
      action: 'LESSON_CREATED',
      targetCollection: 'lessons',
      targetId: lesson._id.toString(),
      ipAddress: req.ip,
      metadata: { title },
    });

    res.status(201).json({
      ...lesson.toObject(),
      id: lesson._id.toString(),
      questions: createdQuestions.map((q) => ({ ...q.toObject(), id: q._id.toString() })),
    });
  });

  static softDeleteLesson = asyncHandler(async (req: AuthRequest, res: Response) => {
    const lesson = await LessonModel.findOneAndUpdate(
      { _id: req.params.id, ...notDeleted },
      { $set: { deletedAt: new Date() } },
      { returnDocument: 'after' }
    );
    if (!lesson) throw new NotFoundError('Lesson not found');

    await QuestionModel.updateMany(
      { lessonId: lesson._id },
      { $set: { deletedAt: new Date() } }
    );

    await recordAuditLog({
      actorUserId: req.user?.id || null,
      actorRole: req.user?.role || 'TEACHER',
      action: 'LESSON_SOFT_DELETED',
      targetCollection: 'lessons',
      targetId: lesson._id.toString(),
      ipAddress: req.ip,
    });

    res.status(200).json({ status: 'deleted', id: lesson._id.toString() });
  });
}

import { Request, Response } from 'express';
import { prisma } from '../config/db';
import { ALL_FALLBACK_LESSONS, getFallbackLesson } from '../config/fallbackLessons';

export class LessonController {
  static async getAllCourses(req: Request, res: Response) {
    try {
      let courses = await prisma.course.findMany({
        include: {
          lessons: {
            orderBy: { order: 'asc' },
            include: { questions: true },
          },
        },
      });

      if (!courses || courses.length === 0) {
        // Group fallback lessons into structured courses
        const langLessons = ALL_FALLBACK_LESSONS.filter((l) => l.course.category === 'Language Arts' || l.course.category === 'History & Physics' || l.course.category === 'Astronomy');
        const sciLessons = ALL_FALLBACK_LESSONS.filter((l) => l.course.category === 'Science & Nature' || l.course.category === 'Marine Biology' || l.course.category === 'Geology');

        courses = [
          {
            id: '6c25cff9-89ca-4bf6-b7fa-e49b60baf0c1',
            title: 'Reading, Inventions & Vocabulary Essentials',
            category: 'Language Arts & Discovery',
            icon: 'BookOpen',
            description: 'Interactive multimodal chapters designed for dyslexic readers to boost decoding, comprehension, and vocabulary.',
            createdAt: new Date(),
            lessons: langLessons,
          } as any,
          {
            id: '94d8a789-2188-4508-8cf0-4619f8364305',
            title: 'Scientific Concepts, Oceans & Space Systems',
            category: 'Science, Nature & Space',
            icon: 'Microscope',
            description: 'Visual and auditory STEM chapters breaking complex natural ecosystems, galaxies, and geology into clear, manageable concepts.',
            createdAt: new Date(),
            lessons: sciLessons,
          } as any,
        ];
      }

      return res.status(200).json(courses);
    } catch (err: any) {
      console.warn('Database error in getAllCourses, returning fallback courses:', err);
      const langLessons = ALL_FALLBACK_LESSONS.filter((l) => l.course.category === 'Language Arts' || l.course.category === 'History & Physics' || l.course.category === 'Astronomy');
      const sciLessons = ALL_FALLBACK_LESSONS.filter((l) => l.course.category === 'Science & Nature' || l.course.category === 'Marine Biology' || l.course.category === 'Geology');

      return res.status(200).json([
        {
          id: '6c25cff9-89ca-4bf6-b7fa-e49b60baf0c1',
          title: 'Reading, Inventions & Vocabulary Essentials',
          category: 'Language Arts & Discovery',
          icon: 'BookOpen',
          description: 'Interactive multimodal chapters designed for dyslexic readers to boost decoding, comprehension, and vocabulary.',
          createdAt: new Date(),
          lessons: langLessons,
        },
        {
          id: '94d8a789-2188-4508-8cf0-4619f8364305',
          title: 'Scientific Concepts, Oceans & Space Systems',
          category: 'Science, Nature & Space',
          icon: 'Microscope',
          description: 'Visual and auditory STEM chapters breaking complex natural ecosystems, galaxies, and geology into clear, manageable concepts.',
          createdAt: new Date(),
          lessons: sciLessons,
        },
      ]);
    }
  }

  static async getAllLessons(req: Request, res: Response) {
    try {
      let lessons = await prisma.lesson.findMany({
        orderBy: { order: 'asc' },
        include: {
          course: true,
          questions: true,
        },
      });

      if (!lessons || lessons.length === 0) {
        lessons = ALL_FALLBACK_LESSONS as any;
      }

      return res.status(200).json(lessons);
    } catch (err: any) {
      console.warn('Database error in getAllLessons, returning fallback lessons:', err);
      return res.status(200).json(ALL_FALLBACK_LESSONS);
    }
  }

  static async getLessonById(req: Request, res: Response) {
    try {
      let lesson = await prisma.lesson.findUnique({
        where: { id: req.params.id },
        include: {
          course: true,
          questions: true,
        },
      });

      if (!lesson) {
        const orderMatch = req.params.id.match(/^(?:lesson|chapter)-?(\d+)$/i);
        if (orderMatch) {
          const orderNum = parseInt(orderMatch[1], 10);
          lesson = await prisma.lesson.findFirst({
            where: { order: orderNum },
            include: {
              course: true,
              questions: true,
            },
          });
        }
      }

      const activeLesson: any = lesson || getFallbackLesson(req.params.id);

      // Check if studentId or difficulty was requested for adaptive question filtering
      let targetDifficulty = (req.query.difficulty as string)?.toUpperCase();

      if (!targetDifficulty && req.query.studentId) {
        const studentProfile = await prisma.studentProfile.findFirst({
          where: {
            OR: [
              { id: req.query.studentId as string },
              { userId: req.query.studentId as string },
            ],
          },
          include: { learnerState: true },
        });

        if (studentProfile?.learnerState?.currentDifficulty) {
          targetDifficulty = studentProfile.learnerState.currentDifficulty.toUpperCase();
        }
      }

      // Adapt question ordering: questions matching the student's level come first
      let questionsList = activeLesson.questions || [];
      if (targetDifficulty) {
        const matched = questionsList.filter((q: any) => q.difficulty?.toUpperCase() === targetDifficulty);
        const others = questionsList.filter((q: any) => q.difficulty?.toUpperCase() !== targetDifficulty);
        questionsList = [...matched, ...others];
      }

      // Parse JSON string options for each question
      const formattedLesson = {
        ...activeLesson,
        targetDifficulty: targetDifficulty || activeLesson.difficulty,
        questions: questionsList.map((q: any) => ({
          ...q,
          options: typeof q.options === 'string' ? JSON.parse(q.options) : q.options,
        })),
      };

      return res.status(200).json(formattedLesson);
    } catch (err: any) {
      console.warn('Database error in getLessonById, returning fallback lesson:', err);
      return res.status(200).json(getFallbackLesson(req.params.id));
    }
  }

  static async createLesson(req: Request, res: Response) {
    try {
      const { courseId, title, summary, content, simplifiedContent, audioUrl, difficulty, order, questions } = req.body;

      const lesson = await prisma.lesson.create({
        data: {
          courseId,
          title,
          summary,
          content,
          simplifiedContent: simplifiedContent || content,
          audioUrl,
          difficulty: difficulty || 'MEDIUM',
          order: order || 1,
          questions: questions ? {
            create: questions.map((q: any) => ({
              questionText: q.questionText,
              options: JSON.stringify(q.options),
              correctAnswer: q.correctAnswer,
              explanation: q.explanation,
              simplifiedExplanation: q.simplifiedExplanation || q.explanation,
              difficulty: q.difficulty || 'MEDIUM',
              concept: q.concept || 'Reading Comprehension',
            })),
          } : undefined,
        },
        include: { questions: true },
      });

      return res.status(201).json(lesson);
    } catch (err: any) {
      return res.status(400).json({ error: err.message || 'Failed to create lesson' });
    }
  }
}

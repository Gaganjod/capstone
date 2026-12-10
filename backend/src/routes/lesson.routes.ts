import { Router } from 'express';
import { LessonController } from '../controllers/lesson.controller';
import { authenticateJWT, optionalAuth, requireRole } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { createLessonSchema } from '../validators/schemas';

const router = Router();

router.get('/courses', LessonController.getAllCourses);
router.get('/', optionalAuth, LessonController.getAllLessons);
router.get('/:id', optionalAuth, LessonController.getLessonById);
router.post('/create', authenticateJWT, requireRole(['TEACHER', 'ADMIN']), validateBody(createLessonSchema), LessonController.createLesson);
router.post('/', authenticateJWT, requireRole(['TEACHER', 'ADMIN']), validateBody(createLessonSchema), LessonController.createLesson);
router.delete('/:id', authenticateJWT, requireRole(['TEACHER', 'ADMIN']), LessonController.softDeleteLesson);

export default router;

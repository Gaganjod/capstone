import { Router } from 'express';
import { StudentController } from '../controllers/student.controller';
import { authenticateJWT, requireRole, requireSelfOrRoles } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { goalsUpdateSchema, readingAccuracySchema } from '../validators/schemas';

const router = Router();

router.get('/', authenticateJWT, requireRole(['TEACHER', 'RESEARCHER', 'ADMIN']), StudentController.getAllStudents);
router.get('/:id', authenticateJWT, requireSelfOrRoles('id', ['TEACHER', 'ADMIN']), StudentController.getStudentOverview);
router.get('/:studentId/overview', authenticateJWT, requireSelfOrRoles('studentId', ['TEACHER', 'ADMIN']), StudentController.getStudentOverview);
router.get('/:studentId/learner-state', authenticateJWT, requireSelfOrRoles('studentId', ['TEACHER', 'ADMIN']), StudentController.getLearnerState);
router.put('/:studentId/goals', authenticateJWT, requireSelfOrRoles('studentId', ['TEACHER', 'ADMIN']), validateBody(goalsUpdateSchema), StudentController.updateGoals);
router.post('/:studentId/reading-accuracy', authenticateJWT, requireSelfOrRoles('studentId', ['TEACHER', 'ADMIN']), validateBody(readingAccuracySchema), StudentController.recordReadingAccuracy);

export default router;

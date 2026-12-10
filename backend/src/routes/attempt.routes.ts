import { Router } from 'express';
import { AttemptController } from '../controllers/attempt.controller';
import { authenticateJWT, requireSelfOrRoles } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { attemptCreateSchema, readingSessionSchema } from '../validators/schemas';

const router = Router();

router.post('/', authenticateJWT, requireSelfOrRoles('studentId', ['TEACHER', 'ADMIN']), validateBody(attemptCreateSchema), AttemptController.createAttempt);
router.post('/reading-sessions', authenticateJWT, requireSelfOrRoles('studentId', ['TEACHER', 'ADMIN']), validateBody(readingSessionSchema), AttemptController.createReadingSession);
router.get('/reading-sessions/student/:studentId', authenticateJWT, requireSelfOrRoles('studentId', ['TEACHER', 'ADMIN']), AttemptController.listStudentReadingSessions);

export default router;

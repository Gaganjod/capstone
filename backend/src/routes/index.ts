import { Router } from 'express';
import mlRoutes from './ml.routes';
import authRoutes from './auth.routes';
import privacyRoutes from './privacy.routes';
import studentRoutes from './student.routes';
import lessonRoutes from './lesson.routes';
import attemptRoutes from './attempt.routes';
import recommendationRoutes from './recommendation.routes';
import analyticsRoutes from './analytics.routes';
import accessibilityRoutes from './accessibility.routes';
import genaiRoutes from './genai.routes';
import { AnalyticsController } from '../controllers/analytics.controller';
import { AttemptController } from '../controllers/attempt.controller';
import { authenticateJWT, requireRole, requireSelfOrRoles } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import {
  assessmentSubmitSchema,
  createExperimentSchema,
  readingSessionSchema,
} from '../validators/schemas';

const router = Router();

router.use('/auth', authRoutes);
router.use('/privacy', privacyRoutes);
router.use('/students', studentRoutes);
router.use('/lessons', lessonRoutes);
router.use('/attempts', attemptRoutes);
router.use('/recommendations', recommendationRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/accessibility', accessibilityRoutes);
router.use('/genai', genaiRoutes);
router.use('/ml', mlRoutes);

// Clean semantic aliases matching target API module layout
router.get('/teachers/dashboard', authenticateJWT, requireRole(['TEACHER', 'ADMIN']), AnalyticsController.getTeacherDashboard);
router.get('/teachers/export', authenticateJWT, requireRole(['TEACHER', 'ADMIN']), AnalyticsController.exportTeacherReport);

router.post('/assessments', authenticateJWT, requireSelfOrRoles('studentId', ['TEACHER', 'ADMIN']), validateBody(assessmentSubmitSchema), AnalyticsController.submitAssessment);

router.post('/reading-sessions', authenticateJWT, requireSelfOrRoles('studentId', ['TEACHER', 'ADMIN']), validateBody(readingSessionSchema), AttemptController.createReadingSession);
router.get('/reading-sessions/student/:studentId', authenticateJWT, requireSelfOrRoles('studentId', ['TEACHER', 'ADMIN']), AttemptController.listStudentReadingSessions);

router.get('/experiments/comparison', AnalyticsController.getExperimentComparison);
router.post('/experiments', authenticateJWT, requireRole(['RESEARCHER', 'ADMIN']), validateBody(createExperimentSchema), AnalyticsController.createExperiment);
router.get('/experiments/export', authenticateJWT, requireRole(['RESEARCHER', 'ADMIN']), AnalyticsController.exportResearchDataset);

export default router;

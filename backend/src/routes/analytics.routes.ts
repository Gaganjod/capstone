import { Router } from 'express';
import { AnalyticsController } from '../controllers/analytics.controller';
import { authenticateJWT, requireRole, requireSelfOrRoles } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { assessmentSubmitSchema, createExperimentSchema } from '../validators/schemas';

const router = Router();

router.get('/student/:studentId', authenticateJWT, requireSelfOrRoles('studentId', ['TEACHER', 'ADMIN']), AnalyticsController.getStudentAnalytics);
router.get('/experiment', AnalyticsController.getExperimentComparison);
router.post('/experiments', authenticateJWT, requireRole(['RESEARCHER', 'ADMIN']), validateBody(createExperimentSchema), AnalyticsController.createExperiment);
router.post('/assessment', authenticateJWT, requireSelfOrRoles('studentId', ['TEACHER', 'ADMIN']), validateBody(assessmentSubmitSchema), AnalyticsController.submitAssessment);
router.get('/teacher/dashboard', authenticateJWT, requireRole(['TEACHER', 'ADMIN']), AnalyticsController.getTeacherDashboard);
router.get('/teacher/export', authenticateJWT, requireRole(['TEACHER', 'ADMIN']), AnalyticsController.exportTeacherReport);
router.get('/research/export', authenticateJWT, requireRole(['RESEARCHER', 'ADMIN']), AnalyticsController.exportResearchDataset);

export default router;

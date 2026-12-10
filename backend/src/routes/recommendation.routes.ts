import { Router } from 'express';
import { RecommendationController } from '../controllers/recommendation.controller';
import { authenticateJWT, requireSelfOrRoles } from '../middleware/auth.middleware';

const router = Router();

router.get('/explanation/:id', authenticateJWT, RecommendationController.getExplanationById);
router.get('/:studentId', authenticateJWT, requireSelfOrRoles('studentId', ['TEACHER', 'RESEARCHER', 'ADMIN']), RecommendationController.getRecommendationForStudent);

export default router;

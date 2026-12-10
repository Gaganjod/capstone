import { Router } from 'express';
import { AccessibilityController } from '../controllers/accessibility.controller';
import { authenticateJWT, requireSelfOrRoles } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { accessibilityUpdateSchema } from '../validators/schemas';

const router = Router();

router.get('/:studentId', authenticateJWT, requireSelfOrRoles('studentId', ['TEACHER', 'ADMIN']), AccessibilityController.getSettings);
router.put('/', authenticateJWT, requireSelfOrRoles('studentId', ['TEACHER', 'ADMIN']), validateBody(accessibilityUpdateSchema), AccessibilityController.updateSettings);
router.put('/:studentId', authenticateJWT, requireSelfOrRoles('studentId', ['TEACHER', 'ADMIN']), validateBody(accessibilityUpdateSchema), AccessibilityController.updateSettings);

export default router;

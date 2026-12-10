import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authenticateJWT } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { consentUpdateSchema } from '../validators/schemas';

const router = Router();

router.patch('/consent', authenticateJWT, validateBody(consentUpdateSchema), AuthController.updateConsent);
router.get('/export', authenticateJWT, AuthController.exportMyData);
router.delete('/account', authenticateJWT, AuthController.deleteMyAccount);

export default router;

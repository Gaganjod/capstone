import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { authenticateJWT, requireRole } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import {
  clerkExchangeSchema,
  consentUpdateSchema,
  loginSchema,
  refreshSchema,
  registerSchema,
} from '../validators/schemas';

const router = Router();

router.post('/register', validateBody(registerSchema), AuthController.register);
router.post('/login', validateBody(loginSchema), AuthController.login);
router.post('/clerk-exchange', validateBody(clerkExchangeSchema), AuthController.clerkExchange);
router.post('/refresh', validateBody(refreshSchema), AuthController.refresh);
router.post('/logout', authenticateJWT, AuthController.logout);
router.get('/me', authenticateJWT, AuthController.getMe);
router.patch('/consent', authenticateJWT, validateBody(consentUpdateSchema), AuthController.updateConsent);
router.get('/users', authenticateJWT, requireRole(['ADMIN']), AuthController.listUsers);

export default router;

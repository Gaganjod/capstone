import { Router } from 'express';
import { authenticateJWT, AuthRequest, requireRole, requireSelfOrRoles } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/error.middleware';
import { validateBody } from '../middleware/validate.middleware';
import { predictReadabilitySchema, registerDatasetSchema, trainModelSchema } from '../validators/schemas';
import {
  getHealth,
  getMetrics,
  listDatasets,
  listTrainingRuns,
  listVersions,
  predictReadability,
  predictStudentPerformance,
  queueTrainingRun,
  registerDataset,
  setActiveModelVersion,
  syncLearnerDataAndTrain,
} from '../services/mlService';

const router = Router();

router.get('/health', asyncHandler(async (_req, res) => {
  res.json(await getHealth());
}));

router.get('/metrics', asyncHandler(async (_req, res) => {
  res.json(await getMetrics());
}));

router.get('/versions', asyncHandler(async (_req, res) => {
  res.json(await listVersions());
}));

router.get('/datasets', authenticateJWT, requireRole(['TEACHER', 'RESEARCHER', 'ADMIN']), asyncHandler(async (_req, res) => {
  res.json(await listDatasets());
}));

router.post('/datasets', authenticateJWT, requireRole(['RESEARCHER', 'ADMIN']), validateBody(registerDatasetSchema), asyncHandler(async (req, res) => {
  res.status(201).json(await registerDataset(req.body));
}));

router.get('/runs', authenticateJWT, requireRole(['TEACHER', 'RESEARCHER', 'ADMIN']), asyncHandler(async (_req, res) => {
  res.json(await listTrainingRuns());
}));

router.post('/train', authenticateJWT, requireRole(['RESEARCHER', 'ADMIN']), validateBody(trainModelSchema), asyncHandler(async (req: AuthRequest, res) => {
  const job = await queueTrainingRun({ ...req.body, triggeredByUserId: req.user?.id });
  res.status(202).json(job);
}));

router.post('/retrain', authenticateJWT, requireRole(['RESEARCHER', 'ADMIN']), asyncHandler(async (req: AuthRequest, res) => {
  const job = await queueTrainingRun({ triggeredByUserId: req.user?.id });
  res.status(202).json(job);
}));

router.post('/sync-and-train', authenticateJWT, requireRole(['TEACHER', 'RESEARCHER', 'ADMIN']), asyncHandler(async (req: AuthRequest, res) => {
  const job = await syncLearnerDataAndTrain(req.user?.id);
  res.status(202).json(job);
}));

router.post('/versions/:id/promote', authenticateJWT, requireRole(['RESEARCHER', 'ADMIN']), asyncHandler(async (req: AuthRequest, res) => {
  res.json(await setActiveModelVersion(req.params.id, 'PROMOTE', req.user?.id));
}));

router.post('/versions/:id/rollback', authenticateJWT, requireRole(['RESEARCHER', 'ADMIN']), asyncHandler(async (req: AuthRequest, res) => {
  res.json(await setActiveModelVersion(req.params.id, 'ROLLBACK', req.user?.id));
}));

router.post('/readability', authenticateJWT, validateBody(predictReadabilitySchema), asyncHandler(async (req, res) => {
  res.json(await predictReadability(req.body.text));
}));

router.get('/performance-forecast/:studentId', authenticateJWT, requireSelfOrRoles('studentId', ['TEACHER', 'RESEARCHER', 'ADMIN']), asyncHandler(async (req, res) => {
  res.json(await predictStudentPerformance(req.params.studentId));
}));

export default router;

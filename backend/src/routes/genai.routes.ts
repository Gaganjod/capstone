import { Router } from 'express';
import { GenAIController } from '../controllers/genai.controller';
import { authenticateJWT } from '../middleware/auth.middleware';
import { validateBody } from '../middleware/validate.middleware';
import {
  generateChapterSchema,
  generateQuestionsSchema,
  simplifySchema,
  vocabExplainSchema,
} from '../validators/schemas';

const router = Router();

router.post('/simplify', authenticateJWT, validateBody(simplifySchema), GenAIController.simplifyText);
router.post('/vocabulary', authenticateJWT, validateBody(vocabExplainSchema), GenAIController.explainVocabulary);
router.post('/hint', authenticateJWT, GenAIController.generateHint);
router.post('/explanation', authenticateJWT, GenAIController.generateExplanation);
router.post('/feedback', authenticateJWT, GenAIController.generateFeedback);
router.post('/questions', authenticateJWT, validateBody(generateQuestionsSchema), GenAIController.generateQuestions);
router.post('/chapters', authenticateJWT, validateBody(generateChapterSchema), GenAIController.generateChapter);

export default router;

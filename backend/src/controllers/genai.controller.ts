import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/error.middleware';
import { AIService } from '../services/ai.service';

export class GenAIController {
  static simplifyText = asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await AIService.simplifyText({
      ...req.body,
      studentId: req.body.studentId || req.user?.studentId,
      userId: req.user?.id,
    });
    res.status(200).json(result);
  });

  static explainVocabulary = asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await AIService.explainVocabulary({
      ...req.body,
      studentId: req.body.studentId || req.user?.studentId,
      userId: req.user?.id,
    });
    res.status(200).json(result);
  });

  static generateHint = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { questionText, concept, errorCount, studentId } = req.body;
    const result = await AIService.generateHint(questionText || '', concept || 'Reading', errorCount || 1);
    if (studentId || req.user?.studentId) {
      await AIService.logAIInteraction({
        studentId: studentId || req.user?.studentId,
        userId: req.user?.id,
        promptType: 'GENERATE_HINT',
        inputContent: questionText || concept || 'Hint request',
        outputContent: result.hintText,
        modelUsed: 'hint-engine-v2',
        provider: 'fallback',
      });
    }
    res.status(200).json(result);
  });

  static generateExplanation = asyncHandler(async (req: Request, res: Response) => {
    const { concept, studentAnswer, correctAnswer } = req.body;
    const result = await AIService.generateExplanation(
      concept || 'Reading',
      String(studentAnswer ?? ''),
      String(correctAnswer ?? '')
    );
    res.status(200).json(result);
  });

  static generateFeedback = asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await AIService.generatePersonalizedFeedback({
      accuracy: Number(req.body.accuracy ?? 70),
      oralAccuracy: req.body.oralAccuracy,
      difficulty: req.body.difficulty || 'MEDIUM',
      studentId: req.body.studentId || req.user?.studentId,
    });
    res.status(200).json(result);
  });

  static generateQuestions = asyncHandler(async (req: AuthRequest, res: Response) => {
    const result = await AIService.generateDynamicQuestions({
      ...req.body,
      studentId: req.body.studentId || req.user?.studentId,
      userId: req.user?.id,
    });
    res.status(200).json(result);
  });

  static generateChapter = asyncHandler(async (req: AuthRequest, res: Response) => {
    const chapter = await AIService.generateDynamicChapter({
      ...req.body,
      studentId: req.body.studentId || req.user?.studentId,
      userId: req.user?.id,
    });
    res.status(201).json({ chapter, generatedAt: new Date().toISOString() });
  });
}

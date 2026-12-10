import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { asyncHandler, ForbiddenError, NotFoundError } from '../middleware/error.middleware';
import { AdaptationService } from '../services/adaptation.service';
import { LearnerService } from '../services/learner.service';
import { RecommendationExplanationModel } from '../models';
import { isValidObjectId } from '../utils/mongoHelpers';

export class RecommendationController {
  static getRecommendationForStudent = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { studentId } = req.params;
    if (req.user?.role === 'RESEARCHER') {
      const profile = await LearnerService.resolveStudentProfile(studentId);
      if (!profile.researchConsentOptIn) {
        throw new ForbiddenError('Learner has not opted into anonymized research inspection');
      }
    }
    const engineType = ((req.query.engine as string) || 'ML_ADAPTIVE').toUpperCase() as
      | 'NON_ADAPTIVE'
      | 'RULE_BASED'
      | 'ML_ADAPTIVE';

    const recommendation = await AdaptationService.getRecommendation(studentId, engineType);
    res.status(200).json(recommendation);
  });

  static getExplanationById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      throw new NotFoundError('Invalid explanation identifier');
    }

    const explanation = await RecommendationExplanationModel.findOne({
      $or: [{ _id: id }, { recommendationId: id }],
    })
      .populate('recommendationId')
      .lean();

    if (!explanation) {
      throw new NotFoundError('Recommendation explanation not found');
    }

    res.status(200).json(explanation);
  });
}

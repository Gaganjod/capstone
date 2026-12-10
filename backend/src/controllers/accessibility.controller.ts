import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/error.middleware';
import { AccessibilityPreferenceModel } from '../models';
import { LearnerService } from '../services/learner.service';

export class AccessibilityController {
  static getSettings = asyncHandler(async (req: Request, res: Response) => {
    const profile = await LearnerService.resolveStudentProfile(req.params.studentId);
    let settings = await AccessibilityPreferenceModel.findOne({ studentId: profile._id });
    if (!settings) {
      settings = await AccessibilityPreferenceModel.create({ studentId: profile._id });
    }
    res.status(200).json(settings);
  });

  static updateSettings = asyncHandler(async (req: Request, res: Response) => {
    const targetId = req.params.studentId || req.body.studentId;
    const profile = await LearnerService.resolveStudentProfile(targetId);

    const { studentId: _ignored, ...updates } = req.body;
    const settings = await AccessibilityPreferenceModel.findOneAndUpdate(
      { studentId: profile._id },
      { $set: updates },
      { upsert: true, returnDocument: 'after', runValidators: true }
    );
    res.status(200).json(settings);
  });
}

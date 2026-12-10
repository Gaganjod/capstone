import mongoose, { Document, Schema, Types } from 'mongoose';
import { softDeleteSchemaFields } from '../utils/mongoHelpers';

export interface IAssessment extends Document {
  studentId?: Types.ObjectId | null;
  title: string;
  description: string;
  targetLevel: string;
  readingAccuracy?: number;
  comprehensionScore?: number;
  averageResponseTimeMs?: number;
  errorCount?: number;
  recommendedDifficulty?: 'EASY' | 'MEDIUM' | 'HARD';
  recommendedModality?: 'TEXT' | 'AUDIO' | 'AUDIO_TEXT' | 'HIGHLIGHTED_TEXT';
  recommendedPacing?: 'SLOWER' | 'STANDARD' | 'ACCELERATED';
  disclaimer: string;
  completedAt?: Date | null;
  deletedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const AssessmentSchema = new Schema<IAssessment>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'StudentProfile', default: null, index: true },
    title: { type: String, required: true, maxlength: 200 },
    description: { type: String, required: true, maxlength: 1000 },
    targetLevel: { type: String, default: 'Initial Screening' },
    readingAccuracy: { type: Number, min: 0, max: 100 },
    comprehensionScore: { type: Number, min: 0, max: 100 },
    averageResponseTimeMs: { type: Number, min: 0 },
    errorCount: { type: Number, min: 0 },
    recommendedDifficulty: { type: String, enum: ['EASY', 'MEDIUM', 'HARD'] },
    recommendedModality: {
      type: String,
      enum: ['TEXT', 'AUDIO', 'AUDIO_TEXT', 'HIGHLIGHTED_TEXT'],
    },
    recommendedPacing: { type: String, enum: ['SLOWER', 'STANDARD', 'ACCELERATED'] },
    disclaimer: {
      type: String,
      default:
        'These metrics are learning-system estimates for adaptive personalization, not a clinical medical diagnosis.',
    },
    completedAt: { type: Date, default: null },
    ...softDeleteSchemaFields,
  },
  {
    collection: 'assessments',
    timestamps: true,
  }
);

AssessmentSchema.index({ studentId: 1, completedAt: -1 });

export const AssessmentModel =
  mongoose.models.Assessment || mongoose.model<IAssessment>('Assessment', AssessmentSchema);

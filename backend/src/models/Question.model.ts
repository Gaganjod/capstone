import mongoose, { Document, Schema, Types } from 'mongoose';
import { softDeleteSchemaFields } from '../utils/mongoHelpers';

export interface IQuestion extends Document {
  lessonId: Types.ObjectId;
  questionText: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  simplifiedExplanation?: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  concept: string;
  audioUrl?: string | null;
  isAIGenerated: boolean;
  promptVersion?: string;
  deletedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const QuestionSchema = new Schema<IQuestion>(
  {
    lessonId: { type: Schema.Types.ObjectId, ref: 'Lesson', required: true, index: true },
    questionText: { type: String, required: true, maxlength: 600 },
    options: {
      type: [String],
      required: true,
      validate: {
        validator: (arr: string[]) => arr.length >= 2 && arr.length <= 6,
        message: 'Questions must contain between 2 and 6 options',
      },
    },
    correctAnswer: { type: Number, required: true, min: 0, max: 5 },
    explanation: { type: String, required: true, maxlength: 1000 },
    simplifiedExplanation: { type: String, maxlength: 600 },
    difficulty: { type: String, enum: ['EASY', 'MEDIUM', 'HARD'], default: 'MEDIUM' },
    concept: { type: String, default: 'Reading Comprehension', maxlength: 120 },
    audioUrl: { type: String, default: null },
    isAIGenerated: { type: Boolean, default: false },
    promptVersion: { type: String, default: 'v1.0' },
    ...softDeleteSchemaFields,
  },
  {
    collection: 'questions',
    timestamps: true,
  }
);

QuestionSchema.index({ lessonId: 1, difficulty: 1, deletedAt: 1 });

export const QuestionModel =
  mongoose.models.Question || mongoose.model<IQuestion>('Question', QuestionSchema);

import mongoose, { Document, Schema, Types } from 'mongoose';
import { softDeleteSchemaFields } from '../utils/mongoHelpers';

export interface IVocabularyItem {
  term: string;
  simpleDefinition: string;
  example?: string;
}

export interface ILesson extends Document {
  courseId: Types.ObjectId;
  slug: string;
  title: string;
  summary: string;
  content: string;
  simplifiedContent: string;
  vocabularyGlossary: IVocabularyItem[];
  audioUrl?: string | null;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  estimatedReadabilityScore?: number | null;
  order: number;
  isAIGenerated: boolean;
  reviewStatus: 'APPROVED' | 'PENDING_REVIEW';
  createdByUserId?: Types.ObjectId | null;
  deletedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const VocabularyItemSchema = new Schema<IVocabularyItem>(
  {
    term: { type: String, required: true, maxlength: 80 },
    simpleDefinition: { type: String, required: true, maxlength: 400 },
    example: { type: String, maxlength: 400 },
  },
  { _id: false }
);

const LessonSchema = new Schema<ILesson>(
  {
    courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: String, required: true, trim: true, maxlength: 220 },
    summary: { type: String, required: true, maxlength: 600 },
    content: { type: String, required: true, maxlength: 20000 },
    simplifiedContent: { type: String, required: true, maxlength: 20000 },
    vocabularyGlossary: {
      type: [VocabularyItemSchema],
      default: [],
      validate: {
        validator: (arr: IVocabularyItem[]) => arr.length <= 25,
        message: 'Vocabulary glossary bounded to 25 items per lesson',
      },
    },
    audioUrl: { type: String, default: null },
    difficulty: { type: String, enum: ['EASY', 'MEDIUM', 'HARD'], default: 'MEDIUM' },
    estimatedReadabilityScore: { type: Number, default: null },
    order: { type: Number, default: 1, min: 1 },
    isAIGenerated: { type: Boolean, default: false },
    reviewStatus: {
      type: String,
      enum: ['APPROVED', 'PENDING_REVIEW'],
      default: 'APPROVED',
    },
    createdByUserId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    ...softDeleteSchemaFields,
  },
  {
    collection: 'lessons',
    timestamps: true,
  }
);

LessonSchema.index({ courseId: 1, order: 1 });
LessonSchema.index({ difficulty: 1, reviewStatus: 1, deletedAt: 1 });

export const LessonModel =
  mongoose.models.Lesson || mongoose.model<ILesson>('Lesson', LessonSchema);

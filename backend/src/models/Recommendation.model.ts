import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IRecommendation extends Document {
  studentId: Types.ObjectId;
  targetDifficulty: 'EASY' | 'MEDIUM' | 'HARD';
  targetModality: 'TEXT' | 'AUDIO' | 'AUDIO_TEXT' | 'HIGHLIGHTED_TEXT';
  targetPacing: 'SLOWER' | 'STANDARD' | 'ACCELERATED';
  targetFeedback:
    | 'ENCOURAGING_ELABORATE'
    | 'DIRECT_CORRECTIVE'
    | 'CONCEPTUAL_HINT'
    | 'MINIMAL_PROMPT';
  engineType: 'NON_ADAPTIVE' | 'RULE_BASED' | 'ML_ADAPTIVE';
  confidence: number;
  modelVersionId?: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const RecommendationSchema = new Schema<IRecommendation>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'StudentProfile', required: true },
    targetDifficulty: { type: String, enum: ['EASY', 'MEDIUM', 'HARD'], default: 'MEDIUM' },
    targetModality: {
      type: String,
      enum: ['TEXT', 'AUDIO', 'AUDIO_TEXT', 'HIGHLIGHTED_TEXT'],
      default: 'AUDIO_TEXT',
    },
    targetPacing: {
      type: String,
      enum: ['SLOWER', 'STANDARD', 'ACCELERATED'],
      default: 'STANDARD',
    },
    targetFeedback: {
      type: String,
      enum: ['ENCOURAGING_ELABORATE', 'DIRECT_CORRECTIVE', 'CONCEPTUAL_HINT', 'MINIMAL_PROMPT'],
      default: 'ENCOURAGING_ELABORATE',
    },
    engineType: {
      type: String,
      enum: ['NON_ADAPTIVE', 'RULE_BASED', 'ML_ADAPTIVE'],
      default: 'ML_ADAPTIVE',
    },
    confidence: { type: Number, default: 0.85, min: 0, max: 1 },
    modelVersionId: { type: Schema.Types.ObjectId, ref: 'ModelVersion', default: null },
  },
  {
    collection: 'recommendations',
    timestamps: true,
  }
);

RecommendationSchema.index({ studentId: 1, createdAt: -1 });
RecommendationSchema.index({ engineType: 1, createdAt: -1 });

export const RecommendationModel =
  mongoose.models.Recommendation ||
  mongoose.model<IRecommendation>('Recommendation', RecommendationSchema);

import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IRecommendationExplanation extends Document {
  recommendationId: Types.ObjectId;
  featureImportances: Record<string, number>;
  shapValues: Record<string, number>;
  baseValue: number;
  predictedClassIndex: number;
  predictedClassLabel: string;
  whatWasRecommended: string;
  whyRecommended: string;
  naturalLanguageReasoning: string;
  missingInformation: string[];
  observedData: Record<string, number>;
  modelConfidence: number;
  shapAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const RecommendationExplanationSchema = new Schema<IRecommendationExplanation>(
  {
    recommendationId: {
      type: Schema.Types.ObjectId,
      ref: 'Recommendation',
      required: true,
      unique: true,
    },
    featureImportances: { type: Schema.Types.Mixed, required: true },
    shapValues: { type: Schema.Types.Mixed, required: true },
    baseValue: { type: Number, default: 0 },
    predictedClassIndex: { type: Number, default: 1 },
    predictedClassLabel: { type: String, default: 'AUDIO_TEXT' },
    whatWasRecommended: { type: String, required: true, maxlength: 500 },
    whyRecommended: { type: String, required: true, maxlength: 1500 },
    naturalLanguageReasoning: { type: String, required: true, maxlength: 1500 },
    missingInformation: {
      type: [String],
      default: [],
      validate: {
        validator: (arr: string[]) => arr.length <= 20,
        message: 'Missing information notices capped at 20 items',
      },
    },
    observedData: { type: Schema.Types.Mixed, required: true },
    modelConfidence: { type: Number, default: 0.85, min: 0, max: 1 },
    shapAvailable: { type: Boolean, default: true },
  },
  {
    collection: 'recommendation_explanations',
    timestamps: true,
  }
);

export const RecommendationExplanationModel =
  mongoose.models.RecommendationExplanation ||
  mongoose.model<IRecommendationExplanation>(
    'RecommendationExplanation',
    RecommendationExplanationSchema
  );

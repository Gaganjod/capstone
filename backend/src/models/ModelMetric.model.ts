import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IModelMetric extends Document {
  modelVersionId: Types.ObjectId;
  mlTask:
    | 'READABILITY_REGRESSION'
    | 'MODALITY_CLASSIFICATION'
    | 'DIFFICULTY_CLASSIFICATION'
    | 'PERFORMANCE_PREDICTION'
    | 'EYE_TRACKING_BENCHMARK';
  splitType: string;
  accuracy?: number | null;
  precisionMacro?: number | null;
  recallMacro?: number | null;
  f1Macro?: number | null;
  rocAuc?: number | null;
  calibrationBrier?: number | null;
  mae?: number | null;
  rmse?: number | null;
  r2?: number | null;
  cvMean?: number | null;
  cvStd?: number | null;
  confusionMatrix?: number[][] | null;
  subgroupMetrics?: Record<string, unknown>;
  featureImportances?: Record<string, number>;
  evaluatedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ModelMetricSchema = new Schema<IModelMetric>(
  {
    modelVersionId: { type: Schema.Types.ObjectId, ref: 'ModelVersion', required: true },
    mlTask: {
      type: String,
      enum: [
        'READABILITY_REGRESSION',
        'MODALITY_CLASSIFICATION',
        'DIFFICULTY_CLASSIFICATION',
        'PERFORMANCE_PREDICTION',
        'EYE_TRACKING_BENCHMARK',
      ],
      required: true,
    },
    splitType: { type: String, required: true, default: 'participant_group_kfold' },
    accuracy: { type: Number, default: null },
    precisionMacro: { type: Number, default: null },
    recallMacro: { type: Number, default: null },
    f1Macro: { type: Number, default: null },
    rocAuc: { type: Number, default: null },
    calibrationBrier: { type: Number, default: null },
    mae: { type: Number, default: null },
    rmse: { type: Number, default: null },
    r2: { type: Number, default: null },
    cvMean: { type: Number, default: null },
    cvStd: { type: Number, default: null },
    confusionMatrix: { type: Schema.Types.Mixed, default: null },
    subgroupMetrics: { type: Schema.Types.Mixed, default: {} },
    featureImportances: { type: Schema.Types.Mixed, default: {} },
    evaluatedAt: { type: Date, default: Date.now },
  },
  {
    collection: 'model_metrics',
    timestamps: true,
  }
);

ModelMetricSchema.index({ modelVersionId: 1, evaluatedAt: -1 });
ModelMetricSchema.index({ mlTask: 1, evaluatedAt: -1 });

export const ModelMetricModel =
  mongoose.models.ModelMetric || mongoose.model<IModelMetric>('ModelMetric', ModelMetricSchema);

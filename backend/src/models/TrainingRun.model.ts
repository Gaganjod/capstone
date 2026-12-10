import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ITrainingRun extends Document {
  datasetId: Types.ObjectId;
  mlTask:
    | 'READABILITY_REGRESSION'
    | 'MODALITY_CLASSIFICATION'
    | 'DIFFICULTY_CLASSIFICATION'
    | 'PERFORMANCE_PREDICTION'
    | 'EYE_TRACKING_BENCHMARK';
  modelType: string;
  status: 'QUEUED' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  config: Record<string, unknown>;
  mlflowRunId?: string | null;
  startedAt?: Date | null;
  completedAt?: Date | null;
  errorMessage?: string | null;
  triggeredByUserId?: Types.ObjectId | null;
  createdAt: Date;
  updatedAt: Date;
}

const TrainingRunSchema = new Schema<ITrainingRun>(
  {
    datasetId: { type: Schema.Types.ObjectId, ref: 'Dataset', required: true },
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
    modelType: { type: String, required: true, default: 'xgboost' },
    status: {
      type: String,
      enum: ['QUEUED', 'RUNNING', 'COMPLETED', 'FAILED'],
      default: 'QUEUED',
    },
    config: { type: Schema.Types.Mixed, default: {} },
    mlflowRunId: { type: String, default: null },
    startedAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
    errorMessage: { type: String, default: null, maxlength: 1000 },
    triggeredByUserId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  },
  {
    collection: 'training_runs',
    timestamps: true,
  }
);

TrainingRunSchema.index({ status: 1, createdAt: -1 });
TrainingRunSchema.index({ mlTask: 1, createdAt: -1 });

export const TrainingRunModel =
  mongoose.models.TrainingRun || mongoose.model<ITrainingRun>('TrainingRun', TrainingRunSchema);

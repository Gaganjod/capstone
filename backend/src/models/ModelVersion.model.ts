import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IModelVersion extends Document {
  trainingRunId: Types.ObjectId;
  datasetId: Types.ObjectId;
  mlTask:
    | 'READABILITY_REGRESSION'
    | 'MODALITY_CLASSIFICATION'
    | 'DIFFICULTY_CLASSIFICATION'
    | 'PERFORMANCE_PREDICTION'
    | 'EYE_TRACKING_BENCHMARK';
  versionTag: string;
  modelType: string;
  artifactPath: string;
  featureSchema: string[];
  randomSeed: number;
  isActive: boolean;
  deploymentStatus: 'STAGED' | 'DEPLOYED' | 'ARCHIVED' | 'ROLLED_BACK';
  mlflowRunId?: string | null;
  trainedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ModelVersionSchema = new Schema<IModelVersion>(
  {
    trainingRunId: { type: Schema.Types.ObjectId, ref: 'TrainingRun', required: true },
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
    versionTag: { type: String, required: true, unique: true, trim: true },
    modelType: { type: String, required: true },
    artifactPath: { type: String, required: true },
    featureSchema: {
      type: [String],
      default: [],
      validate: {
        validator: (arr: string[]) => arr.length <= 100,
        message: 'Feature schema capped at 100 entries',
      },
    },
    randomSeed: { type: Number, default: 42 },
    isActive: { type: Boolean, default: false },
    deploymentStatus: {
      type: String,
      enum: ['STAGED', 'DEPLOYED', 'ARCHIVED', 'ROLLED_BACK'],
      default: 'STAGED',
    },
    mlflowRunId: { type: String, default: null },
    trainedAt: { type: Date, default: Date.now },
  },
  {
    collection: 'model_versions',
    timestamps: true,
  }
);

ModelVersionSchema.index({ mlTask: 1, isActive: 1 });
ModelVersionSchema.index({ deploymentStatus: 1, trainedAt: -1 });

export const ModelVersionModel =
  mongoose.models.ModelVersion || mongoose.model<IModelVersion>('ModelVersion', ModelVersionSchema);

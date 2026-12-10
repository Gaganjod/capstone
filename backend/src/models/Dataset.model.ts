import mongoose, { Document, Schema } from 'mongoose';
import { softDeleteSchemaFields } from '../utils/mongoHelpers';

export interface IDataset extends Document {
  name: string;
  sourceName: string;
  sourceUrl: string;
  license: string;
  permittedUsage: string;
  mlTask:
    | 'READABILITY_REGRESSION'
    | 'MODALITY_CLASSIFICATION'
    | 'DIFFICULTY_CLASSIFICATION'
    | 'PERFORMANCE_PREDICTION'
    | 'EYE_TRACKING_BENCHMARK';
  featureSchema: string[];
  recordCount: number;
  participantCount: number;
  datasetVersion: string;
  storagePath: string;
  validationStatus: 'PENDING' | 'VALIDATED' | 'FAILED';
  validationSummary: Record<string, unknown>;
  isSimulated: boolean;
  deletedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const DatasetSchema = new Schema<IDataset>(
  {
    name: { type: String, required: true, unique: true, trim: true, maxlength: 160 },
    sourceName: { type: String, required: true, trim: true, maxlength: 200 },
    sourceUrl: { type: String, required: true, trim: true, maxlength: 400 },
    license: { type: String, required: true, maxlength: 120 },
    permittedUsage: { type: String, required: true, maxlength: 600 },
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
    featureSchema: {
      type: [String],
      default: [],
      validate: {
        validator: (arr: string[]) => arr.length <= 100,
        message: 'Feature schema capped at 100 features',
      },
    },
    recordCount: { type: Number, default: 0, min: 0 },
    participantCount: { type: Number, default: 0, min: 0 },
    datasetVersion: { type: String, required: true, default: 'v1.0.0' },
    storagePath: { type: String, required: true },
    validationStatus: {
      type: String,
      enum: ['PENDING', 'VALIDATED', 'FAILED'],
      default: 'PENDING',
    },
    validationSummary: { type: Schema.Types.Mixed, default: {} },
    isSimulated: { type: Boolean, default: false },
    ...softDeleteSchemaFields,
  },
  {
    collection: 'datasets',
    timestamps: true,
  }
);

DatasetSchema.index({ mlTask: 1, validationStatus: 1, deletedAt: 1 });

export const DatasetModel =
  mongoose.models.Dataset || mongoose.model<IDataset>('Dataset', DatasetSchema);

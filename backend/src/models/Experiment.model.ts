import mongoose, { Document, Schema, Types } from 'mongoose';
import { softDeleteSchemaFields } from '../utils/mongoHelpers';

export interface IExperiment extends Document {
  name: string;
  hypothesis: string;
  description: string;
  enginesCompared: ('NON_ADAPTIVE' | 'RULE_BASED' | 'ML_ADAPTIVE')[];
  status: 'DRAFT' | 'ACTIVE' | 'COMPLETED' | 'ARCHIVED';
  cohortFilter: Record<string, unknown>;
  isDemoData: boolean;
  createdByUserId?: Types.ObjectId | null;
  deletedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const ExperimentSchema = new Schema<IExperiment>(
  {
    name: { type: String, required: true, unique: true, trim: true, maxlength: 180 },
    hypothesis: { type: String, required: true, maxlength: 600 },
    description: { type: String, required: true, maxlength: 1500 },
    enginesCompared: {
      type: [String],
      enum: ['NON_ADAPTIVE', 'RULE_BASED', 'ML_ADAPTIVE'],
      default: ['NON_ADAPTIVE', 'RULE_BASED', 'ML_ADAPTIVE'],
    },
    status: {
      type: String,
      enum: ['DRAFT', 'ACTIVE', 'COMPLETED', 'ARCHIVED'],
      default: 'ACTIVE',
    },
    cohortFilter: { type: Schema.Types.Mixed, default: {} },
    isDemoData: { type: Boolean, default: false },
    createdByUserId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    ...softDeleteSchemaFields,
  },
  {
    collection: 'experiments',
    timestamps: true,
  }
);

ExperimentSchema.index({ status: 1, isDemoData: 1 });

export const ExperimentModel =
  mongoose.models.Experiment || mongoose.model<IExperiment>('Experiment', ExperimentSchema);

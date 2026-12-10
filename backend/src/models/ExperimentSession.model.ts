import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IExperimentSession extends Document {
  experimentId?: Types.ObjectId | null;
  studentId: Types.ObjectId;
  anonymizedParticipantId: string;
  engineType: 'NON_ADAPTIVE' | 'RULE_BASED' | 'ML_ADAPTIVE';
  learningGain: number;
  accuracyDelta: number;
  comprehensionDelta: number;
  completionTimeMs: number;
  isDemoData: boolean;
  timestamp: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ExperimentSessionSchema = new Schema<IExperimentSession>(
  {
    experimentId: { type: Schema.Types.ObjectId, ref: 'Experiment', default: null },
    studentId: { type: Schema.Types.ObjectId, ref: 'StudentProfile', required: true },
    anonymizedParticipantId: { type: String, required: true, index: true },
    engineType: {
      type: String,
      enum: ['NON_ADAPTIVE', 'RULE_BASED', 'ML_ADAPTIVE'],
      default: 'ML_ADAPTIVE',
    },
    learningGain: { type: Number, required: true },
    accuracyDelta: { type: Number, required: true },
    comprehensionDelta: { type: Number, required: true },
    completionTimeMs: { type: Number, required: true, min: 0 },
    isDemoData: { type: Boolean, default: false },
    timestamp: { type: Date, default: Date.now },
  },
  {
    collection: 'experiment_sessions',
    timestamps: true,
  }
);

ExperimentSessionSchema.index({ experimentId: 1, engineType: 1 });
ExperimentSessionSchema.index({ engineType: 1, isDemoData: 1, timestamp: -1 });

export const ExperimentSessionModel =
  mongoose.models.ExperimentSession ||
  mongoose.model<IExperimentSession>('ExperimentSession', ExperimentSessionSchema);

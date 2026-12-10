import mongoose, { Document, Schema, Types } from 'mongoose';

export interface ILearnerState extends Document {
  studentId: Types.ObjectId;
  readingAccuracy: number;
  comprehensionScore: number;
  averageResponseTime: number;
  errorRate: number;
  audioPerformance: number;
  textPerformance: number;
  currentDifficulty: 'EASY' | 'MEDIUM' | 'HARD';
  preferredModality: 'TEXT' | 'AUDIO' | 'AUDIO_TEXT' | 'HIGHLIGHTED_TEXT';
  pacingMode: 'SLOWER' | 'STANDARD' | 'ACCELERATED';
  feedbackStrategy:
    | 'ENCOURAGING_ELABORATE'
    | 'DIRECT_CORRECTIVE'
    | 'CONCEPTUAL_HINT'
    | 'MINIMAL_PROMPT';
  engagementScore: number;
  recentPerformanceTrend: 'IMPROVING' | 'STABLE' | 'DECLINING';
  attemptHistoryCount: number;
  readingSessionCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const LearnerStateSchema = new Schema<ILearnerState>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'StudentProfile', required: true, unique: true },
    readingAccuracy: { type: Number, default: 68.0, min: 0, max: 100 },
    comprehensionScore: { type: Number, default: 72.0, min: 0, max: 100 },
    averageResponseTime: { type: Number, default: 6500.0, min: 0 },
    errorRate: { type: Number, default: 0.28, min: 0, max: 1 },
    audioPerformance: { type: Number, default: 84.0, min: 0, max: 100 },
    textPerformance: { type: Number, default: 62.0, min: 0, max: 100 },
    currentDifficulty: {
      type: String,
      enum: ['EASY', 'MEDIUM', 'HARD'],
      default: 'MEDIUM',
    },
    preferredModality: {
      type: String,
      enum: ['TEXT', 'AUDIO', 'AUDIO_TEXT', 'HIGHLIGHTED_TEXT'],
      default: 'AUDIO_TEXT',
    },
    pacingMode: {
      type: String,
      enum: ['SLOWER', 'STANDARD', 'ACCELERATED'],
      default: 'STANDARD',
    },
    feedbackStrategy: {
      type: String,
      enum: ['ENCOURAGING_ELABORATE', 'DIRECT_CORRECTIVE', 'CONCEPTUAL_HINT', 'MINIMAL_PROMPT'],
      default: 'ENCOURAGING_ELABORATE',
    },
    engagementScore: { type: Number, default: 85.0, min: 0, max: 100 },
    recentPerformanceTrend: {
      type: String,
      enum: ['IMPROVING', 'STABLE', 'DECLINING'],
      default: 'STABLE',
    },
    attemptHistoryCount: { type: Number, default: 0, min: 0 },
    readingSessionCount: { type: Number, default: 0, min: 0 },
  },
  {
    collection: 'learner_states',
    timestamps: true,
  }
);

LearnerStateSchema.index({ recentPerformanceTrend: 1, updatedAt: -1 });

export const LearnerStateModel =
  mongoose.models.LearnerState || mongoose.model<ILearnerState>('LearnerState', LearnerStateSchema);

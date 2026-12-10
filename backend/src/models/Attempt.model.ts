import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IAttempt extends Document {
  studentId: Types.ObjectId;
  lessonId: Types.ObjectId;
  questionId: Types.ObjectId;
  chosenOption: number;
  isCorrect: boolean;
  responseTimeMs: number;
  modalityUsed: 'TEXT' | 'AUDIO' | 'AUDIO_TEXT' | 'HIGHLIGHTED_TEXT';
  hintUsed: boolean;
  retryCount: number;
  engineType: 'NON_ADAPTIVE' | 'RULE_BASED' | 'ML_ADAPTIVE';
  timestamp: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AttemptSchema = new Schema<IAttempt>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'StudentProfile', required: true },
    lessonId: { type: Schema.Types.ObjectId, ref: 'Lesson', required: true },
    questionId: { type: Schema.Types.ObjectId, ref: 'Question', required: true },
    chosenOption: { type: Number, required: true, min: 0, max: 10 },
    isCorrect: { type: Boolean, required: true },
    responseTimeMs: { type: Number, required: true, min: 0, max: 600000 },
    modalityUsed: {
      type: String,
      enum: ['TEXT', 'AUDIO', 'AUDIO_TEXT', 'HIGHLIGHTED_TEXT'],
      default: 'AUDIO_TEXT',
    },
    hintUsed: { type: Boolean, default: false },
    retryCount: { type: Number, default: 0, min: 0 },
    engineType: {
      type: String,
      enum: ['NON_ADAPTIVE', 'RULE_BASED', 'ML_ADAPTIVE'],
      default: 'ML_ADAPTIVE',
    },
    timestamp: { type: Date, default: Date.now },
  },
  {
    collection: 'attempts',
    timestamps: true,
  }
);

AttemptSchema.index({ studentId: 1, timestamp: -1 });
AttemptSchema.index({ lessonId: 1, studentId: 1 });
AttemptSchema.index({ engineType: 1, timestamp: -1 });

export const AttemptModel =
  mongoose.models.Attempt || mongoose.model<IAttempt>('Attempt', AttemptSchema);

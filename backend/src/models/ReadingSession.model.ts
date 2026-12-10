import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IReadingSession extends Document {
  studentId: Types.ObjectId;
  lessonId: Types.ObjectId;
  modalityUsed: 'TEXT' | 'AUDIO' | 'AUDIO_TEXT' | 'HIGHLIGHTED_TEXT';
  readingSpeed: number;
  pageTint: string;
  simplifiedModeUsed: boolean;
  lineFocusUsed: boolean;
  durationSeconds: number;
  wordsTotal: number;
  wordsMatched: number;
  oralAccuracy?: number | null;
  wordsPerMinute?: number | null;
  missedWords: string[];
  speechConsentGiven: boolean;
  audioUploaded: boolean;
  completed: boolean;
  startedAt: Date;
  endedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const ReadingSessionSchema = new Schema<IReadingSession>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'StudentProfile', required: true },
    lessonId: { type: Schema.Types.ObjectId, ref: 'Lesson', required: true },
    modalityUsed: {
      type: String,
      enum: ['TEXT', 'AUDIO', 'AUDIO_TEXT', 'HIGHLIGHTED_TEXT'],
      default: 'AUDIO_TEXT',
    },
    readingSpeed: { type: Number, default: 1.0, min: 0.5, max: 2.0 },
    pageTint: { type: String, default: 'cream' },
    simplifiedModeUsed: { type: Boolean, default: false },
    lineFocusUsed: { type: Boolean, default: false },
    durationSeconds: { type: Number, default: 0, min: 0 },
    wordsTotal: { type: Number, default: 0, min: 0 },
    wordsMatched: { type: Number, default: 0, min: 0 },
    oralAccuracy: { type: Number, default: null, min: 0, max: 100 },
    wordsPerMinute: { type: Number, default: null, min: 0, max: 400 },
    missedWords: {
      type: [String],
      default: [],
      validate: {
        validator: (arr: string[]) => arr.length <= 50,
        message: 'Missed words list bounded to 50 words per session',
      },
    },
    speechConsentGiven: { type: Boolean, default: false },
    audioUploaded: { type: Boolean, default: false }, // Enforce privacy: never store unconsented raw audio
    completed: { type: Boolean, default: false },
    startedAt: { type: Date, default: Date.now },
    endedAt: { type: Date, default: null },
  },
  {
    collection: 'reading_sessions',
    timestamps: true,
  }
);

ReadingSessionSchema.index({ studentId: 1, startedAt: -1 });
ReadingSessionSchema.index({ studentId: 1, lessonId: 1, completed: 1 });

export const ReadingSessionModel =
  mongoose.models.ReadingSession ||
  mongoose.model<IReadingSession>('ReadingSession', ReadingSessionSchema);

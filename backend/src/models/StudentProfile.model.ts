import mongoose, { Document, Schema, Types } from 'mongoose';
import { softDeleteSchemaFields } from '../utils/mongoHelpers';

export interface IAchievementBadge {
  code: string;
  title: string;
  earnedAt: Date;
}

export interface IStudentProfile extends Document {
  userId: Types.ObjectId;
  age: number;
  gradeLevel: string;
  readingLevel: string;
  dyslexiaSeverity: 'MILD' | 'MODERATE' | 'SEVERE';
  dailyGoalMinutes: number;
  weeklyChapterGoal: number;
  currentStreakDays: number;
  longestStreakDays: number;
  lastLearningDate?: Date | null;
  achievements: IAchievementBadge[];
  anonymizedResearchId: string;
  researchConsentOptIn: boolean;
  speechRecognitionConsent: boolean;
  guardianConsentStatus: 'NOT_REQUIRED' | 'PENDING' | 'VERIFIED';
  deletedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const AchievementSchema = new Schema<IAchievementBadge>(
  {
    code: { type: String, required: true, maxlength: 64 },
    title: { type: String, required: true, maxlength: 120 },
    earnedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const StudentProfileSchema = new Schema<IStudentProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    age: { type: Number, default: 10, min: 4, max: 99 },
    gradeLevel: { type: String, default: 'Grade 5', trim: true, maxlength: 40 },
    readingLevel: { type: String, default: 'Intermediate', trim: true, maxlength: 40 },
    dyslexiaSeverity: {
      type: String,
      enum: ['MILD', 'MODERATE', 'SEVERE'],
      default: 'MODERATE',
    },
    dailyGoalMinutes: { type: Number, default: 20, min: 5, max: 180 },
    weeklyChapterGoal: { type: Number, default: 3, min: 1, max: 20 },
    currentStreakDays: { type: Number, default: 0, min: 0 },
    longestStreakDays: { type: Number, default: 0, min: 0 },
    lastLearningDate: { type: Date, default: null },
    achievements: {
      type: [AchievementSchema],
      default: [],
      validate: {
        validator: (arr: IAchievementBadge[]) => arr.length <= 50,
        message: 'Achievements bounded to 50 entries',
      },
    },
    anonymizedResearchId: { type: String, required: true, unique: true },
    researchConsentOptIn: { type: Boolean, default: false },
    speechRecognitionConsent: { type: Boolean, default: false },
    guardianConsentStatus: {
      type: String,
      enum: ['NOT_REQUIRED', 'PENDING', 'VERIFIED'],
      default: 'NOT_REQUIRED',
    },
    ...softDeleteSchemaFields,
  },
  {
    collection: 'student_profiles',
    timestamps: true,
  }
);

StudentProfileSchema.index({ dyslexiaSeverity: 1, researchConsentOptIn: 1 });

export const StudentProfileModel =
  mongoose.models.StudentProfile ||
  mongoose.model<IStudentProfile>('StudentProfile', StudentProfileSchema);

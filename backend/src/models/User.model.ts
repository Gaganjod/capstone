import mongoose, { Document, Schema } from 'mongoose';
import { softDeleteSchemaFields } from '../utils/mongoHelpers';

export type UserRole = 'STUDENT' | 'TEACHER' | 'RESEARCHER' | 'ADMIN';

export interface IRefreshSession {
  tokenHash: string;
  createdAt: Date;
  expiresAt: Date;
  userAgent?: string;
}

export interface IUser extends Document {
  clerkUserId?: string | null;
  name: string;
  email: string;
  passwordHash?: string | null;
  role: UserRole;
  consentAccepted: boolean;
  consentTimestamp?: Date | null;
  guardianConsentRequired: boolean;
  guardianConsentVerified: boolean;
  guardianEmail?: string | null;
  refreshSessions: IRefreshSession[];
  lastLoginAt?: Date | null;
  deletedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const RefreshSessionSchema = new Schema<IRefreshSession>(
  {
    tokenHash: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
    userAgent: { type: String, maxlength: 256 },
  },
  { _id: false }
);

const UserSchema = new Schema<IUser>(
  {
    clerkUserId: { type: String, default: null },
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email address'],
    },
    passwordHash: { type: String, required: false, default: null },
    role: {
      type: String,
      enum: ['STUDENT', 'TEACHER', 'RESEARCHER', 'ADMIN'],
      default: 'STUDENT',
      index: true,
    },
    consentAccepted: { type: Boolean, default: false },
    consentTimestamp: { type: Date, default: null },
    guardianConsentRequired: { type: Boolean, default: false },
    guardianConsentVerified: { type: Boolean, default: false },
    guardianEmail: { type: String, lowercase: true, trim: true, default: null },
    // Strictly bounded to 5 active sessions to avoid unbounded array growth
    refreshSessions: {
      type: [RefreshSessionSchema],
      default: [],
      validate: {
        validator: (arr: IRefreshSession[]) => arr.length <= 5,
        message: 'Maximum of 5 concurrent refresh sessions allowed',
      },
    },
    lastLoginAt: { type: Date, default: null },
    ...softDeleteSchemaFields,
  },
  {
    collection: 'users',
    timestamps: true,
  }
);

UserSchema.index({ role: 1, deletedAt: 1 });
UserSchema.index(
  { clerkUserId: 1 },
  { unique: true, partialFilterExpression: { clerkUserId: { $type: 'string' } } }
);

export const UserModel = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

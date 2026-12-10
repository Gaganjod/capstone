import mongoose, { Document, Schema, Types } from 'mongoose';
import { softDeleteSchemaFields } from '../utils/mongoHelpers';

export interface ITeacherProfile extends Document {
  userId: Types.ObjectId;
  school: string;
  department: string;
  cohortNames: string[];
  deletedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const TeacherProfileSchema = new Schema<ITeacherProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    school: { type: String, default: 'AdaptLearn Academy', trim: true, maxlength: 140 },
    department: { type: String, default: 'Special Education', trim: true, maxlength: 140 },
    cohortNames: {
      type: [String],
      default: ['Primary Literacy Cohort'],
      validate: {
        validator: (arr: string[]) => arr.length <= 20,
        message: 'Maximum of 20 cohort tags per educator',
      },
    },
    ...softDeleteSchemaFields,
  },
  {
    collection: 'teacher_profiles',
    timestamps: true,
  }
);

export const TeacherProfileModel =
  mongoose.models.TeacherProfile ||
  mongoose.model<ITeacherProfile>('TeacherProfile', TeacherProfileSchema);

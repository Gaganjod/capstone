import mongoose, { Document, Schema } from 'mongoose';
import { softDeleteSchemaFields } from '../utils/mongoHelpers';

export interface ICourse extends Document {
  slug: string;
  title: string;
  description: string;
  category: string;
  icon: string;
  isPublished: boolean;
  deletedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const CourseSchema = new Schema<ICourse>(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    description: { type: String, required: true, maxlength: 1000 },
    category: { type: String, default: 'Language Arts', trim: true },
    icon: { type: String, default: 'BookOpen' },
    isPublished: { type: Boolean, default: true },
    ...softDeleteSchemaFields,
  },
  {
    collection: 'courses',
    timestamps: true,
  }
);

CourseSchema.index({ category: 1, isPublished: 1 });

export const CourseModel =
  mongoose.models.Course || mongoose.model<ICourse>('Course', CourseSchema);

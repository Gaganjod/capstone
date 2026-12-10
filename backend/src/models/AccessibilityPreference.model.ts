import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IAccessibilityPreference extends Document {
  studentId: Types.ObjectId;
  fontSize: 'small' | 'medium' | 'large' | 'extra-large';
  fontFamily: 'OpenDyslexic' | 'Lexend' | 'Inter' | 'System';
  letterSpacing: 'normal' | 'wide' | 'extra-wide';
  wordSpacing: 'normal' | 'wide' | 'extra-wide';
  lineSpacing: 'normal' | 'comfortable' | 'large';
  readingWidth: 'narrow' | 'comfortable' | 'wide';
  pageTint: 'default' | 'cream' | 'sage' | 'blue' | 'night';
  readingSpeed: number;
  audioAutoPlay: boolean;
  highlightReading: boolean;
  highContrast: boolean;
  focusOverlay: boolean;
  lineFocus: boolean;
  paragraphFocus: boolean;
  reducedMotion: boolean;
  theme: 'light' | 'dark';
  createdAt: Date;
  updatedAt: Date;
}

const AccessibilityPreferenceSchema = new Schema<IAccessibilityPreference>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'StudentProfile', required: true, unique: true },
    fontSize: { type: String, enum: ['small', 'medium', 'large', 'extra-large'], default: 'medium' },
    fontFamily: {
      type: String,
      enum: ['OpenDyslexic', 'Lexend', 'Inter', 'System'],
      default: 'Lexend',
    },
    letterSpacing: { type: String, enum: ['normal', 'wide', 'extra-wide'], default: 'wide' },
    wordSpacing: { type: String, enum: ['normal', 'wide', 'extra-wide'], default: 'wide' },
    lineSpacing: { type: String, enum: ['normal', 'comfortable', 'large'], default: 'comfortable' },
    readingWidth: { type: String, enum: ['narrow', 'comfortable', 'wide'], default: 'comfortable' },
    pageTint: {
      type: String,
      enum: ['default', 'cream', 'sage', 'blue', 'night'],
      default: 'cream',
    },
    readingSpeed: { type: Number, default: 1.0, min: 0.5, max: 2.0 },
    audioAutoPlay: { type: Boolean, default: true },
    highlightReading: { type: Boolean, default: true },
    highContrast: { type: Boolean, default: false },
    focusOverlay: { type: Boolean, default: false },
    lineFocus: { type: Boolean, default: false },
    paragraphFocus: { type: Boolean, default: false },
    reducedMotion: { type: Boolean, default: false },
    theme: { type: String, enum: ['light', 'dark'], default: 'light' },
  },
  {
    collection: 'accessibility_preferences',
    timestamps: true,
  }
);

export const AccessibilityPreferenceModel =
  mongoose.models.AccessibilityPreference ||
  mongoose.model<IAccessibilityPreference>(
    'AccessibilityPreference',
    AccessibilityPreferenceSchema
  );

import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IAIInteraction extends Document {
  studentId?: Types.ObjectId | null;
  userId?: Types.ObjectId | null;
  promptType:
    | 'SIMPLIFY_TEXT'
    | 'GENERATE_HINT'
    | 'EXPLAIN_CONCEPT'
    | 'EXPLAIN_VOCABULARY'
    | 'GENERATE_QUESTION'
    | 'GENERATE_QUESTIONS'
    | 'GENERATE_CHAPTER'
    | 'PERSONALIZED_FEEDBACK';
  promptVersion: string;
  inputContent: string;
  outputContent: string;
  modelUsed: string;
  provider: 'gemini' | 'fallback';
  tokenUsage: {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
  };
  latencyMs: number;
  cached: boolean;
  moderationPassed: boolean;
  timestamp: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AIInteractionSchema = new Schema<IAIInteraction>(
  {
    studentId: { type: Schema.Types.ObjectId, ref: 'StudentProfile', default: null },
    userId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    promptType: {
      type: String,
      enum: [
        'SIMPLIFY_TEXT',
        'GENERATE_HINT',
        'EXPLAIN_CONCEPT',
        'EXPLAIN_VOCABULARY',
        'GENERATE_QUESTION',
        'GENERATE_QUESTIONS',
        'GENERATE_CHAPTER',
        'PERSONALIZED_FEEDBACK',
      ],
      required: true,
    },
    promptVersion: { type: String, default: 'v2.0.0' },
    inputContent: { type: String, required: true, maxlength: 20000 },
    outputContent: { type: String, required: true, maxlength: 30000 },
    modelUsed: { type: String, default: 'gemini-2.0-flash' },
    provider: { type: String, enum: ['gemini', 'fallback'], default: 'gemini' },
    tokenUsage: {
      promptTokens: { type: Number, default: 0 },
      completionTokens: { type: Number, default: 0 },
      totalTokens: { type: Number, default: 0 },
    },
    latencyMs: { type: Number, default: 0, min: 0 },
    cached: { type: Boolean, default: false },
    moderationPassed: { type: Boolean, default: true },
    timestamp: { type: Date, default: Date.now },
  },
  {
    collection: 'ai_interactions',
    timestamps: true,
  }
);

AIInteractionSchema.index({ studentId: 1, timestamp: -1 });
AIInteractionSchema.index({ promptType: 1, createdAt: -1 });

export const AIInteractionModel =
  mongoose.models.AIInteraction ||
  mongoose.model<IAIInteraction>('AIInteraction', AIInteractionSchema);

import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IAuditLog extends Document {
  actorUserId?: Types.ObjectId | null;
  actorRole: string;
  action: string;
  targetCollection?: string | null;
  targetId?: string | null;
  ipAddress?: string | null;
  metadata: Record<string, unknown>;
  status: 'SUCCESS' | 'DENIED' | 'ERROR';
  timestamp: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AuditLogSchema = new Schema<IAuditLog>(
  {
    actorUserId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    actorRole: { type: String, default: 'ANONYMOUS', maxlength: 40 },
    action: { type: String, required: true, maxlength: 120 },
    targetCollection: { type: String, default: null, maxlength: 80 },
    targetId: { type: String, default: null, maxlength: 120 },
    ipAddress: { type: String, default: null, maxlength: 64 },
    metadata: { type: Schema.Types.Mixed, default: {} },
    status: { type: String, enum: ['SUCCESS', 'DENIED', 'ERROR'], default: 'SUCCESS' },
    timestamp: { type: Date, default: Date.now },
  },
  {
    collection: 'audit_logs',
    timestamps: true,
  }
);

// Compound index + automatic 365-day retention TTL on audit timestamps
AuditLogSchema.index({ actorUserId: 1, timestamp: -1 });
AuditLogSchema.index({ action: 1, timestamp: -1 });
AuditLogSchema.index({ timestamp: 1 }, { expireAfterSeconds: 365 * 24 * 60 * 60 });

export const AuditLogModel =
  mongoose.models.AuditLog || mongoose.model<IAuditLog>('AuditLog', AuditLogSchema);

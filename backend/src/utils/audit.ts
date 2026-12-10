import { AuditLogModel } from '../models';

export interface AuditEventInput {
  actorUserId?: string | null;
  actorRole?: string;
  action: string;
  targetCollection?: string;
  targetId?: string;
  ipAddress?: string;
  metadata?: Record<string, unknown>;
  status?: 'SUCCESS' | 'DENIED' | 'ERROR';
}

export async function recordAuditLog(event: AuditEventInput): Promise<void> {
  try {
    await AuditLogModel.create({
      actorUserId: event.actorUserId || null,
      actorRole: event.actorRole || 'SYSTEM',
      action: event.action,
      targetCollection: event.targetCollection || null,
      targetId: event.targetId || null,
      ipAddress: event.ipAddress || null,
      metadata: event.metadata || {},
      status: event.status || 'SUCCESS',
      timestamp: new Date(),
    });
  } catch (err) {
    console.warn('Audit log write warning:', (err as Error)?.message);
  }
}

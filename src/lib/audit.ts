import { prisma } from "@/lib/prisma";

export type AuditAction =
  | "CREATE"
  | "UPDATE"
  | "DELETE"
  | "GRADE"
  | "LOGIN"
  | "CHANGE_PASSWORD"
  | "EXPORT";

export type AuditEntity =
  | "COURSE"
  | "ASSIGNMENT"
  | "SUBMISSION"
  | "RESOURCE"
  | "ANNOUNCEMENT"
  | "PROFILE"
  | "MESSAGE"
  | "AUTH";

export async function logActivity(params: {
  userId?: string;
  userEmail?: string;
  action: AuditAction;
  entityType: AuditEntity;
  entityId?: string | null;
  details: string;
}): Promise<void> {
  try {
    await prisma.activityLog.create({
      data: {
        userId: params.userId || null,
        userEmail: params.userEmail || null,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId || null,
        details: params.details.slice(0, 1000),
      },
    });
  } catch (err) {
    console.warn("Activity log warning:", err);
  }
}

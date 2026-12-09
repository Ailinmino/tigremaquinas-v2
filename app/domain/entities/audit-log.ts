import type { AuditLog as PrismaAuditLog } from "../../generated/prisma/browser";

export type AuditJsonValue =
    | string
    | number
    | boolean
    | null
    | AuditJsonValue[]
    | { [key: string]: AuditJsonValue };

export type AuditSnapshot = {
    [key: string]: AuditJsonValue;
};

export type AuditLog = Pick<
    PrismaAuditLog,
    | "id"
    | "userId"
    | "reviewerId"
    | "entityType"
    | "entityId"
    | "action"
    | "status"
    | "comment"
    | "createdAt"
    | "reviewedAt"
    | "baseVersion"
> & {
    previousData: AuditSnapshot | null;
    newData: AuditSnapshot | null;
};

import type { AuditLog } from "../entities/audit-log";

import type {
    EntityType,
    AuditAction,
    AuditStatus,
} from "../enums";

export interface ApproveAuditInput {
    id: number;
    comment?: string;
}

export interface RejectAuditInput {
    id: number;
    comment: string;
}

export interface AuditLogFilters {
    userId?: number;
    reviewerId?: number;
    entityType?: EntityType;
    entityId?: number;
    action?: AuditAction;
    status?: AuditStatus;
    createdFrom?: string;
    createdTo?: string;
}

export type AuditLogDto = Pick<
    AuditLog,
    | "id"
    | "userId"
    | "reviewerId"
    | "entityType"
    | "entityId"
    | "action"
    | "status"
    | "previousData"
    | "newData"
    | "comment"
    | "baseVersion"
> & {
    createdAt: string;
    reviewedAt: string | null;
};

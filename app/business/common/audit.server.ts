import { Prisma } from "../../generated/prisma/client";

import {
    Permission,
    type UserContext,
} from "../../domain/contracts/authorization";

import type {
    AuditSnapshot,
} from "../../domain/entities/audit-log";

import {
    EntityType,
    AuditAction,
    AuditStatus,
} from "../../domain/enums";

import {
    BusinessRuleError,
    ForbiddenError,
} from "../../domain/errors/business-error";

import {
    requirePermission,
} from "./authorization.server";

import {
    validateExpectedVersion,
} from "./concurrency.server";

import type {
    TransactionClient,
} from "./transaction.server";

export type AuditScope =
    | "CATEGORY"
    | "PRODUCT"
    | "MEDIA"
    | "USER"
    | "PRODUCT_MEDIA"
    | "PRODUCT_COMPATIBILITY";

export interface AuditRecordInput {
    scope: AuditScope;
    entityId: number | null;
    action: AuditAction;
    previousData: AuditSnapshot | null;
    newData: AuditSnapshot | null;
    baseVersion: number | null;
}

interface AuditScopeConfiguration {
    entityType: EntityType;
    managePermission: Permission;
    proposePermission: Permission | null;
}

const scopeConfiguration: Readonly<
    Record<AuditScope, AuditScopeConfiguration>
> = {
    CATEGORY: {
        entityType: EntityType.CATEGORY,
        managePermission: Permission.CATEGORY_MANAGE,
        proposePermission: null,
    },

    PRODUCT: {
        entityType: EntityType.PRODUCT,
        managePermission: Permission.PRODUCT_MANAGE,
        proposePermission: Permission.PRODUCT_PROPOSE,
    },

    MEDIA: {
        entityType: EntityType.MEDIA,
        managePermission: Permission.MEDIA_MANAGE,
        proposePermission: Permission.MEDIA_PROPOSE,
    },

    USER: {
        entityType: EntityType.USER,
        managePermission: Permission.USER_MANAGE,
        proposePermission: null,
    },

    PRODUCT_MEDIA: {
        entityType: EntityType.PRODUCT,
        managePermission: Permission.PRODUCT_MANAGE,
        proposePermission: Permission.PRODUCT_PROPOSE,
    },

    PRODUCT_COMPATIBILITY: {
        entityType: EntityType.PRODUCT,
        managePermission: Permission.COMPATIBILITY_MANAGE,
        proposePermission: Permission.COMPATIBILITY_PROPOSE,
    },
};

const forbiddenSnapshotFields = new Set([
    "password",
    "passwordhash",
    "newpassword",
    "oldpassword",
    "currentpassword",
    "token",
    "sessiontoken",
    "accesstoken",
    "refreshtoken",
    "apikey",
    "secret",
    "clientsecret",
    "credentials",
    "authorization",
    "cookie",
    "privatekey",
    "databaseurl",
]);

export function assertSafeAuditSnapshot(
    snapshot: AuditSnapshot | null,
): void {
    if (snapshot === null) {
        return;
    }

    const visited = new WeakSet<object>();

    function inspect(value: unknown): void {
        if (
            value === null
            || typeof value === "string"
            || typeof value === "boolean"
        ) {
            return;
        }

        if (typeof value === "number") {
            if (!Number.isFinite(value)) {
                throw new BusinessRuleError(
                    "El snapshot contiene un número no válido.",
                );
            }

            return;
        }

        if (typeof value !== "object") {
            throw new BusinessRuleError(
                "El snapshot contiene datos no serializables.",
            );
        }

        if (visited.has(value)) {
            throw new BusinessRuleError(
                "El snapshot contiene referencias circulares.",
            );
        }

        visited.add(value);

        if (Array.isArray(value)) {
            for (const item of value) {
                inspect(item);
            }

            visited.delete(value);
            return;
        }

        const prototype = Object.getPrototypeOf(value);

        if (
            prototype !== Object.prototype
            && prototype !== null
        ) {
            throw new BusinessRuleError(
                "El snapshot contiene un objeto no permitido.",
            );
        }

        for (const [key, item] of Object.entries(value)) {
            const normalizedKey = key
                .toLowerCase()
                .replace(/[^a-z0-9]/g, "");

            if (
                forbiddenSnapshotFields.has(normalizedKey)
                || key === "__proto__"
                || key === "constructor"
                || key === "prototype"
            ) {
                throw new BusinessRuleError(
                    "El snapshot contiene información no permitida.",
                );
            }

            inspect(item);
        }

        visited.delete(value);
    }

    if (
        typeof snapshot !== "object"
        || Array.isArray(snapshot)
    ) {
        throw new BusinessRuleError(
            "El snapshot debe ser un objeto JSON.",
        );
    }

    inspect(snapshot);
}

function getScopeConfiguration(
    scope: AuditScope,
): AuditScopeConfiguration {
    if (!Object.hasOwn(scopeConfiguration, scope)) {
        throw new BusinessRuleError(
            "El alcance de auditoría no es válido.",
        );
    }

    return scopeConfiguration[scope];
}

function validateEntityId(
    entityId: number | null,
): void {
    if (
        entityId !== null
        && (
            !Number.isSafeInteger(entityId)
            || entityId < 1
            || entityId > 4294967295
        )
    ) {
        throw new BusinessRuleError(
            "El identificador de auditoría no es válido.",
        );
    }
}

export function validateAuditRecord(
    input: AuditRecordInput,
    status: typeof AuditStatus.APPROVED
        | typeof AuditStatus.PENDING,
): void {
    const configuration =
        getScopeConfiguration(input.scope);

    if (
        status !== AuditStatus.APPROVED
        && status !== AuditStatus.PENDING
    ) {
        throw new BusinessRuleError(
            "El estado inicial de auditoría no es válido.",
        );
    }

    if (
        status === AuditStatus.PENDING
        && configuration.proposePermission === null
    ) {
        throw new BusinessRuleError(
            "La entidad no admite propuestas pendientes.",
        );
    }

    validateEntityId(input.entityId);

    assertSafeAuditSnapshot(input.previousData);
    assertSafeAuditSnapshot(input.newData);

    if (
        input.scope === "PRODUCT_MEDIA"
        || input.scope === "PRODUCT_COMPATIBILITY"
    ) {
        if (input.action !== AuditAction.UPDATE) {
            throw new BusinessRuleError(
                "Las asociaciones se auditan como modificaciones del producto.",
            );
        }
    }

    switch (input.action) {
        case AuditAction.CREATE: {
            if (
                input.previousData !== null
                || input.newData === null
                || input.baseVersion !== null
            ) {
                throw new BusinessRuleError(
                    "Los datos de auditoría del alta no son válidos.",
                );
            }

            if (
                status === AuditStatus.APPROVED
                && input.entityId === null
            ) {
                throw new BusinessRuleError(
                    "El alta confirmada requiere un identificador.",
                );
            }

            if (
                status === AuditStatus.PENDING
                && input.entityId !== null
            ) {
                throw new BusinessRuleError(
                    "El alta pendiente no debe tener un identificador de entidad.",
                );
            }

            break;
        }

        case AuditAction.UPDATE:
        case AuditAction.DELETE: {
            if (
                input.entityId === null
                || input.previousData === null
                || input.newData === null
                || input.baseVersion === null
            ) {
                throw new BusinessRuleError(
                    "La operación requiere estados anterior y nuevo, identificador y versión.",
                );
            }

            validateExpectedVersion(
                input.baseVersion,
                "baseVersion",
            );

            break;
        }

        default:
            throw new BusinessRuleError(
                "La acción de auditoría no es válida.",
            );
    }
}

export async function recordApprovedAudit(
    tx: TransactionClient,
    context: UserContext | null | undefined,
    input: AuditRecordInput,
): Promise<number> {
    const configuration =
        getScopeConfiguration(input.scope);

    const user = requirePermission(
        context,
        configuration.managePermission,
    );

    validateAuditRecord(
        input,
        AuditStatus.APPROVED,
    );

    const audit = await tx.auditLog.create({
        data: {
            userId: user.id,
            reviewerId: user.id,
            entityType: configuration.entityType,
            entityId: input.entityId,
            action: input.action,
            status: AuditStatus.APPROVED,
            previousData:
                input.previousData ?? Prisma.DbNull,
            newData:
                input.newData ?? Prisma.DbNull,
            baseVersion: input.baseVersion,
            comment: null,
            reviewedAt: new Date(),
        },

        select: {
            id: true,
        },
    });

    return audit.id;
}

export async function recordPendingAudit(
    tx: TransactionClient,
    context: UserContext | null | undefined,
    input: AuditRecordInput,
): Promise<number> {
    const configuration =
        getScopeConfiguration(input.scope);

    if (configuration.proposePermission === null) {
        throw new ForbiddenError(
            "La entidad no admite propuestas de modificación.",
        );
    }

    const user = requirePermission(
        context,
        configuration.proposePermission,
    );

    validateAuditRecord(
        input,
        AuditStatus.PENDING,
    );

    const audit = await tx.auditLog.create({
        data: {
            userId: user.id,
            reviewerId: null,
            entityType: configuration.entityType,
            entityId: input.entityId,
            action: input.action,
            status: AuditStatus.PENDING,
            previousData:
                input.previousData ?? Prisma.DbNull,
            newData:
                input.newData ?? Prisma.DbNull,
            baseVersion: input.baseVersion,
            comment: null,
            reviewedAt: null,
        },

        select: {
            id: true,
        },
    });

    return audit.id;
}

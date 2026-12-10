import {
    Permission,
    type UserContext,
} from "../../domain/contracts/authorization";

import { UserRole } from "../../domain/enums";

import {
    UnauthorizedError,
    ForbiddenError,
} from "../../domain/errors/business-error";

const rolePermissions: Readonly<
    Record<UserRole, ReadonlySet<Permission>>
> = {
    [UserRole.ADMIN]: new Set<Permission>([
        Permission.CATALOG_READ,
        Permission.CATEGORY_MANAGE,
        Permission.USER_MANAGE,
        Permission.PRODUCT_MANAGE,
        Permission.PRODUCT_PROPOSE,
        Permission.MEDIA_MANAGE,
        Permission.MEDIA_PROPOSE,
        Permission.COMPATIBILITY_MANAGE,
        Permission.COMPATIBILITY_PROPOSE,
        Permission.AUDIT_READ_ALL,
        Permission.AUDIT_READ_CATALOG,
        Permission.AUDIT_READ_OWN,
        Permission.AUDIT_REVIEW,
    ]),

    [UserRole.COLLABORATOR]: new Set<Permission>([
        Permission.CATALOG_READ,
        Permission.PRODUCT_PROPOSE,
        Permission.MEDIA_PROPOSE,
        Permission.COMPATIBILITY_PROPOSE,
        Permission.AUDIT_READ_CATALOG,
        Permission.AUDIT_READ_OWN,
    ]),
};


export function requireAuthenticatedUser(
    context: UserContext | null | undefined,
): UserContext {
    if (!context) {
        throw new UnauthorizedError();
    }

    if (
        !Number.isSafeInteger(context.id)
        || context.id < 1
        || context.id > 4294967295
    ) {
        throw new UnauthorizedError(
            "La identidad del usuario no es válida.",
        );
    }

    if (context.isActive !== true) {
        throw new ForbiddenError(
            "El usuario se encuentra deshabilitado.",
        );
    }

    if (
        context.role !== UserRole.ADMIN
        && context.role !== UserRole.COLLABORATOR
    ) {
        throw new ForbiddenError(
            "El rol del usuario no es válido.",
        );
    }

    return context;
}

export function hasPermission(
    context: UserContext | null | undefined,
    permission: Permission,
): boolean {
    if (
        !context
        || !Number.isSafeInteger(context.id)
        || context.id < 1
        || context.id > 4294967295
        || context.isActive !== true
    ) {
        return false;
    }

    if (
        context.role !== UserRole.ADMIN
        && context.role !== UserRole.COLLABORATOR
    ) {
        return false;
    }

    return rolePermissions[context.role].has(permission);
}

export function requirePermission(
    context: UserContext | null | undefined,
    permission: Permission,
): UserContext {
    const user = requireAuthenticatedUser(context);

    if (!hasPermission(user, permission)) {
        throw new ForbiddenError();
    }

    return user;
}

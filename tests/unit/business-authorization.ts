import assert from "node:assert/strict";

import {
    Permission,
    type UserContext,
} from "../../app/domain/contracts/authorization";

import { UserRole } from "../../app/domain/enums";

import {
    UnauthorizedError,
    ForbiddenError,
} from "../../app/domain/errors/business-error";

import {
    requireAuthenticatedUser,
    hasPermission,
    requirePermission,
} from "../../app/business/common/authorization.server";

// TEST CONTEXTS

const admin: UserContext = {
    id: 1,
    role: UserRole.ADMIN,
    isActive: true,
};

const collaborator: UserContext = {
    id: 2,
    role: UserRole.COLLABORATOR,
    isActive: true,
};

const inactiveAdmin: UserContext = {
    ...admin,
    isActive: false,
};

const inactiveCollaborator: UserContext = {
    ...collaborator,
    isActive: false,
};

// VALID USER CONTEXT

assert.equal(requireAuthenticatedUser(admin), admin);
assert.equal(
    requireAuthenticatedUser(collaborator),
    collaborator,
);

console.log("VALID USER CONTEXT: PASSED");

// MISSING USER CONTEXT

for (const context of [null, undefined]) {
    assert.throws(
        () => requireAuthenticatedUser(context),
        UnauthorizedError,
    );
}

console.log("MISSING USER CONTEXT: PASSED");

// INVALID USER IDENTIFIER

for (const id of [
    0,
    -1,
    1.5,
    NaN,
    Infinity,
    4294967296,
]) {
    const invalidContext: UserContext = {
        ...admin,
        id,
    };

    assert.throws(
        () => requireAuthenticatedUser(invalidContext),
        UnauthorizedError,
    );

    assert.equal(
        hasPermission(
            invalidContext,
            Permission.CATEGORY_MANAGE,
        ),
        false,
    );
}

console.log("INVALID USER IDENTIFIER: PASSED");

// INACTIVE USERS

for (const user of [
    inactiveAdmin,
    inactiveCollaborator,
]) {
    assert.throws(
        () => requireAuthenticatedUser(user),
        ForbiddenError,
    );

    for (const permission of Object.values(Permission)) {
        assert.equal(
            hasPermission(user, permission),
            false,
        );
    }
}

console.log("INACTIVE USERS: PASSED");

// ADMIN PERMISSIONS

for (const permission of Object.values(Permission)) {
    assert.equal(
        hasPermission(admin, permission),
        true,
    );

    assert.equal(
        requirePermission(admin, permission),
        admin,
    );
}

console.log("ADMIN PERMISSIONS: PASSED");

// COLLABORATOR ALLOWED PERMISSIONS

const collaboratorAllowed: Permission[] = [
    Permission.CATALOG_READ,
    Permission.PRODUCT_PROPOSE,
    Permission.MEDIA_PROPOSE,
    Permission.COMPATIBILITY_PROPOSE,
    Permission.AUDIT_READ_CATALOG,
    Permission.AUDIT_READ_OWN,
];



for (const permission of collaboratorAllowed) {
    assert.equal(
        hasPermission(collaborator, permission),
        true,
    );

    assert.equal(
        requirePermission(collaborator, permission),
        collaborator,
    );
}

console.log("COLLABORATOR ALLOWED PERMISSIONS: PASSED");

// COLLABORATOR FORBIDDEN PERMISSIONS

const collaboratorForbidden: Permission[] = [
    Permission.CATEGORY_MANAGE,
    Permission.USER_MANAGE,
    Permission.PRODUCT_MANAGE,
    Permission.MEDIA_MANAGE,
    Permission.COMPATIBILITY_MANAGE,
    Permission.AUDIT_READ_ALL,
    Permission.AUDIT_REVIEW,
];

for (const permission of collaboratorForbidden) {
    assert.equal(
        hasPermission(collaborator, permission),
        false,
    );

    assert.throws(
        () => requirePermission(
            collaborator,
            permission,
        ),
        ForbiddenError,
    );
}

console.log("COLLABORATOR FORBIDDEN PERMISSIONS: PASSED");

// UNAUTHENTICATED PERMISSION REQUEST

for (const context of [null, undefined]) {
    assert.equal(
        hasPermission(
            context,
            Permission.CATALOG_READ,
        ),
        false,
    );

    assert.throws(
        () => requirePermission(
            context,
            Permission.CATALOG_READ,
        ),
        UnauthorizedError,
    );
}

console.log("UNAUTHENTICATED PERMISSION REQUEST: PASSED");

// INVALID USER ROLE

const invalidRoleContext = {
    ...admin,
    role: "SUPER_ADMIN",
} as unknown as UserContext;

assert.equal(
    hasPermission(
        invalidRoleContext,
        Permission.USER_MANAGE,
    ),
    false,
);

assert.throws(
    () => requirePermission(
        invalidRoleContext,
        Permission.USER_MANAGE,
    ),
    ForbiddenError,
);

console.log("INVALID USER ROLE: PASSED");

// UNKNOWN PERMISSION

const unknownPermission =
    "UNKNOWN_PERMISSION" as Permission;

assert.equal(
    hasPermission(admin, unknownPermission),
    false,
);

assert.throws(
    () => requirePermission(
        admin,
        unknownPermission,
    ),
    ForbiddenError,
);

console.log("UNKNOWN PERMISSION: PASSED");

// COMPLETE PERMISSION MATRIX

const allPermissions = Object.values(Permission);

assert.equal(allPermissions.length, 13);
assert.equal(new Set(allPermissions).size, 13);

assert.equal(
    collaboratorAllowed.length
        + collaboratorForbidden.length,
    allPermissions.length,
);

assert.deepEqual(
    new Set([
        ...collaboratorAllowed,
        ...collaboratorForbidden,
    ]),
    new Set(allPermissions),
);

console.log("COMPLETE PERMISSION MATRIX: PASSED");

// USER CONTEXT TYPE SAFETY

type SensitiveContextFields = Extract<
    keyof UserContext,
    | "password"
    | "passwordHash"
    | "email"
    | "newPassword"
>;

const contextHasSensitiveFields:
    [SensitiveContextFields] extends [never]
        ? false
        : true = false;

assert.equal(contextHasSensitiveFields, false);

console.log("USER CONTEXT TYPE SAFETY: PASSED");

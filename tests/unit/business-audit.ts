import assert from "node:assert/strict";

import type {
    AuditSnapshot,
} from "../../app/domain/entities/audit-log";

import type {
    UserContext,
} from "../../app/domain/contracts/authorization";

import {
    AuditAction,
    AuditStatus,
    UserRole,
} from "../../app/domain/enums";

import {
    BusinessRuleError,
    ValidationError,
    ForbiddenError,
    UnauthorizedError,
} from "../../app/domain/errors/business-error";

import {
    assertSafeAuditSnapshot,
    validateAuditRecord,
    recordApprovedAudit,
    recordPendingAudit,
    type AuditRecordInput,
    type AuditScope,
} from "../../app/business/common/audit.server";

import type {
    TransactionClient,
} from "../../app/business/common/transaction.server";

// TEST FIXTURES

const approvedCreate: AuditRecordInput = {
    scope: "CATEGORY",
    entityId: 1,
    action: AuditAction.CREATE,
    previousData: null,
    newData: {
        id: 1,
        name: "Helicoidales",
        version: 1,
    },
    baseVersion: null,
};

const approvedUpdate: AuditRecordInput = {
    scope: "CATEGORY",
    entityId: 1,
    action: AuditAction.UPDATE,
    previousData: {
        id: 1,
        name: "Helicoidales",
        version: 1,
    },
    newData: {
        id: 1,
        name: "Cortadoras helicoidales",
        version: 2,
    },
    baseVersion: 1,
};

const approvedDelete: AuditRecordInput = {
    scope: "CATEGORY",
    entityId: 1,
    action: AuditAction.DELETE,
    previousData: {
        id: 1,
        isActive: true,
        version: 2,
    },
    newData: {
        id: 1,
        isActive: false,
        version: 3,
    },
    baseVersion: 2,
};

const pendingCreate: AuditRecordInput = {
    scope: "PRODUCT",
    entityId: null,
    action: AuditAction.CREATE,
    previousData: null,
    newData: {
        name: "H100",
        slug: "h100",
        categoryId: 1,
        description: "Cortadora helicoidal",
    },
    baseVersion: null,
};

const pendingUpdate: AuditRecordInput = {
    scope: "PRODUCT",
    entityId: 10,
    action: AuditAction.UPDATE,
    previousData: {
        id: 10,
        name: "H100",
        version: 2,
    },
    newData: {
        id: 10,
        name: "H100 Profesional",
    },
    baseVersion: 2,
};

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

// 01 - VALID APPROVED CREATE

assert.doesNotThrow(
    () => validateAuditRecord(
        approvedCreate,
        AuditStatus.APPROVED,
    ),
);

console.log("VALID APPROVED CREATE: PASSED");

// 02 - VALID APPROVED UPDATE

assert.doesNotThrow(
    () => validateAuditRecord(
        approvedUpdate,
        AuditStatus.APPROVED,
    ),
);

console.log("VALID APPROVED UPDATE: PASSED");

// 03 - VALID APPROVED LOGICAL DELETE

assert.doesNotThrow(
    () => validateAuditRecord(
        approvedDelete,
        AuditStatus.APPROVED,
    ),
);

console.log("VALID APPROVED LOGICAL DELETE: PASSED");

// 04 - VALID PENDING CREATE

assert.doesNotThrow(
    () => validateAuditRecord(
        pendingCreate,
        AuditStatus.PENDING,
    ),
);

console.log("VALID PENDING CREATE: PASSED");

// 05 - VALID PENDING UPDATE

assert.doesNotThrow(
    () => validateAuditRecord(
        pendingUpdate,
        AuditStatus.PENDING,
    ),
);

console.log("VALID PENDING UPDATE: PASSED");

// 06 - VALID AUDIT SCOPES

const validScopes: AuditScope[] = [
    "CATEGORY",
    "PRODUCT",
    "MEDIA",
    "USER",
    "PRODUCT_MEDIA",
    "PRODUCT_COMPATIBILITY",
];

for (const scope of validScopes) {
    assert.doesNotThrow(
        () => validateAuditRecord(
            {
                ...approvedUpdate,
                scope,
            },
            AuditStatus.APPROVED,
        ),
    );
}

console.log("VALID AUDIT SCOPES: PASSED");

// 07 - INVALID AUDIT SCOPE

assert.throws(
    () => validateAuditRecord(
        {
            ...approvedUpdate,
            scope: "INVALID_SCOPE" as AuditScope,
        },
        AuditStatus.APPROVED,
    ),
    BusinessRuleError,
);

console.log("INVALID AUDIT SCOPE: PASSED");

// 08 - INVALID INITIAL STATUS

assert.throws(
    () => validateAuditRecord(
        approvedUpdate,
        AuditStatus.REJECTED as typeof AuditStatus.APPROVED,
    ),
    BusinessRuleError,
);

console.log("INVALID INITIAL STATUS: PASSED");

// 09 - RESTRICTED PENDING SCOPES

for (const scope of ["CATEGORY", "USER"] as const) {
    assert.throws(
        () => validateAuditRecord(
            {
                ...pendingUpdate,
                scope,
            },
            AuditStatus.PENDING,
        ),
        BusinessRuleError,
    );
}

console.log("RESTRICTED PENDING SCOPES: PASSED");

// 10 - INVALID CREATE DATA

const invalidCreateRecords: AuditRecordInput[] = [
    {
        ...approvedCreate,
        entityId: null,
    },
    {
        ...approvedCreate,
        previousData: {},
    },
    {
        ...approvedCreate,
        newData: null,
    },
    {
        ...approvedCreate,
        baseVersion: 1,
    },
];

for (const input of invalidCreateRecords) {
    assert.throws(
        () => validateAuditRecord(
            input,
            AuditStatus.APPROVED,
        ),
        BusinessRuleError,
    );
}

console.log("INVALID CREATE DATA: PASSED");

// 11 - PENDING CREATE WITH ENTITY ID

assert.throws(
    () => validateAuditRecord(
        {
            ...pendingCreate,
            entityId: 10,
        },
        AuditStatus.PENDING,
    ),
    BusinessRuleError,
);

console.log("PENDING CREATE WITH ENTITY ID: PASSED");

// 12 - INVALID UPDATE AND DELETE DATA

for (const action of [
    AuditAction.UPDATE,
    AuditAction.DELETE,
]) {
    const invalidRecords: AuditRecordInput[] = [
        {
            ...approvedUpdate,
            action,
            entityId: null,
        },
        {
            ...approvedUpdate,
            action,
            previousData: null,
        },
        {
            ...approvedUpdate,
            action,
            newData: null,
        },
        {
            ...approvedUpdate,
            action,
            baseVersion: null,
        },
    ];

    for (const input of invalidRecords) {
        assert.throws(
            () => validateAuditRecord(
                input,
                AuditStatus.APPROVED,
            ),
            BusinessRuleError,
        );
    }
}

console.log("INVALID UPDATE AND DELETE DATA: PASSED");

// 13 - INVALID ENTITY ID

for (const entityId of [
    0,
    -1,
    1.5,
    NaN,
    Infinity,
    4294967296,
]) {
    assert.throws(
        () => validateAuditRecord(
            {
                ...approvedUpdate,
                entityId,
            },
            AuditStatus.APPROVED,
        ),
        BusinessRuleError,
    );
}

console.log("INVALID ENTITY ID: PASSED");

// 14 - INVALID BASE VERSION

for (const baseVersion of [
    0,
    -1,
    1.5,
    NaN,
    Infinity,
    4294967296,
]) {
    assert.throws(
        () => validateAuditRecord(
            {
                ...approvedUpdate,
                baseVersion,
            },
            AuditStatus.APPROVED,
        ),
        ValidationError,
    );
}

console.log("INVALID BASE VERSION: PASSED");

// 15 - ASSOCIATION ACTION RESTRICTIONS

for (const scope of [
    "PRODUCT_MEDIA",
    "PRODUCT_COMPATIBILITY",
] as const) {
    for (const action of [
        AuditAction.CREATE,
        AuditAction.DELETE,
    ]) {
        assert.throws(
            () => validateAuditRecord(
                {
                    ...approvedUpdate,
                    scope,
                    action,
                },
                AuditStatus.APPROVED,
            ),
            BusinessRuleError,
        );
    }
}

console.log("ASSOCIATION ACTION RESTRICTIONS: PASSED");

// 16 - VALID JSON SNAPSHOT

const validSnapshot: AuditSnapshot = {
    id: 1,
    name: "H100",
    isActive: true,
    fileSize: "102400",
    storageKey: "private/storage/h100.webp",
    metadata: {
        type: "IMAGE",
        description: null,
    },
    associations: [
        {
            productId: 10,
            mediaId: 20,
        },
    ],
};

assert.doesNotThrow(
    () => assertSafeAuditSnapshot(validSnapshot),
);

assert.doesNotThrow(
    () => assertSafeAuditSnapshot(null),
);

console.log("VALID JSON SNAPSHOT: PASSED");

// 17 - SENSITIVE FIELD REJECTION

for (const field of [
    "password",
    "passwordHash",
    "password_hash",
    "PASSWORD-HASH",
    "newPassword",
    "oldPassword",
    "currentPassword",
    "token",
    "sessionToken",
    "accessToken",
    "refreshToken",
    "apiKey",
    "secret",
    "clientSecret",
    "credentials",
    "authorization",
    "cookie",
    "privateKey",
    "databaseUrl",
]) {
    assert.throws(
        () => assertSafeAuditSnapshot({
            [field]: "TEST_SENSITIVE_VALUE",
        }),
        BusinessRuleError,
    );
}

console.log("SENSITIVE FIELD REJECTION: PASSED");

// 18 - NESTED SENSITIVE FIELD REJECTION

assert.throws(
    () => assertSafeAuditSnapshot({
        metadata: {
            passwordHash: "TEST_HASH",
        },
    }),
    BusinessRuleError,
);

assert.throws(
    () => assertSafeAuditSnapshot({
        items: [
            {
                sessionToken: "TEST_TOKEN",
            },
        ],
    }),
    BusinessRuleError,
);

console.log("NESTED SENSITIVE FIELD REJECTION: PASSED");

// 19 - INVALID JSON VALUES

for (const value of [
    undefined,
    NaN,
    Infinity,
    100n,
    new Date(),
    new Map(),
    new Set(),
    Symbol("test"),
    () => true,
]) {
    const invalidSnapshot = {
        value,
    } as unknown as AuditSnapshot;

    assert.throws(
        () => assertSafeAuditSnapshot(invalidSnapshot),
        BusinessRuleError,
    );
}

console.log("INVALID JSON VALUES: PASSED");

// 20 - INVALID SNAPSHOT ROOT

for (const value of [
    undefined,
    "invalid",
    10,
    true,
    [],
]) {
    assert.throws(
        () => assertSafeAuditSnapshot(
            value as unknown as AuditSnapshot,
        ),
        BusinessRuleError,
    );
}

console.log("INVALID SNAPSHOT ROOT: PASSED");

// 21 - CIRCULAR SNAPSHOT REJECTION

const circularSnapshot: AuditSnapshot = {};

circularSnapshot.self = circularSnapshot;

assert.throws(
    () => assertSafeAuditSnapshot(circularSnapshot),
    BusinessRuleError,
);

console.log("CIRCULAR SNAPSHOT REJECTION: PASSED");

// 22 - PROTOTYPE FIELD REJECTION

for (const field of [
    "__proto__",
    "constructor",
    "prototype",
]) {
    const invalidSnapshot = JSON.parse(
        JSON.stringify({
            [field]: "TEST_VALUE",
        }),
    ) as AuditSnapshot;

    assert.throws(
        () => assertSafeAuditSnapshot(invalidSnapshot),
        BusinessRuleError,
    );
}

console.log("PROTOTYPE FIELD REJECTION: PASSED");

// 23 - INVALID ACTION

assert.throws(
    () => validateAuditRecord(
        {
            ...approvedUpdate,
            action: "INVALID_ACTION" as AuditAction,
        },
        AuditStatus.APPROVED,
    ),
    BusinessRuleError,
);

console.log("INVALID ACTION: PASSED");

// AUTHORIZATION TESTS

async function testAuthorization(): Promise<void> {
    // This test client prevents any database access.

    let databaseAccessAttempts = 0;

    const tx = new Proxy(
        {},
        {
            get() {
                databaseAccessAttempts++;

                throw new Error(
                    "Unexpected database access.",
                );
            },
        },
    ) as TransactionClient;

    // 24 - UNAUTHENTICATED AUDIT REJECTION

    await assert.rejects(
        () => recordApprovedAudit(
            tx,
            null,
            approvedUpdate,
        ),
        UnauthorizedError,
    );

    await assert.rejects(
        () => recordPendingAudit(
            tx,
            null,
            pendingUpdate,
        ),
        UnauthorizedError,
    );

    console.log(
        "UNAUTHENTICATED AUDIT REJECTION: PASSED",
    );

    // 25 - COLLABORATOR DIRECT AUDIT REJECTION

    for (const scope of validScopes) {
        await assert.rejects(
            () => recordApprovedAudit(
                tx,
                collaborator,
                {
                    ...approvedUpdate,
                    scope,
                },
            ),
            ForbiddenError,
        );
    }

    console.log(
        "COLLABORATOR DIRECT AUDIT REJECTION: PASSED",
    );

    // 26 - INACTIVE USER REJECTION

    await assert.rejects(
        () => recordApprovedAudit(
            tx,
            {
                ...admin,
                isActive: false,
            },
            approvedUpdate,
        ),
        ForbiddenError,
    );

    await assert.rejects(
        () => recordPendingAudit(
            tx,
            {
                ...collaborator,
                isActive: false,
            },
            pendingUpdate,
        ),
        ForbiddenError,
    );

    console.log("INACTIVE USER REJECTION: PASSED");

    // 27 - RESTRICTED PENDING AUDIT REJECTION

    for (const scope of ["CATEGORY", "USER"] as const) {
        await assert.rejects(
            () => recordPendingAudit(
                tx,
                collaborator,
                {
                    ...pendingUpdate,
                    scope,
                },
            ),
            ForbiddenError,
        );

        await assert.rejects(
            () => recordPendingAudit(
                tx,
                admin,
                {
                    ...pendingUpdate,
                    scope,
                },
            ),
            ForbiddenError,
        );
    }

    console.log(
        "RESTRICTED PENDING AUDIT REJECTION: PASSED",
    );

    // 28 - UNSAFE AUDIT REJECTION

    await assert.rejects(
        () => recordApprovedAudit(
            tx,
            admin,
            {
                ...approvedUpdate,
                newData: {
                    passwordHash: "TEST_HASH",
                },
            },
        ),
        BusinessRuleError,
    );

    await assert.rejects(
        () => recordPendingAudit(
            tx,
            collaborator,
            {
                ...pendingUpdate,
                newData: {
                    sessionToken: "TEST_TOKEN",
                },
            },
        ),
        BusinessRuleError,
    );

    console.log("UNSAFE AUDIT REJECTION: PASSED");

    // 29 - REJECTION BEFORE DATABASE ACCESS

    assert.equal(databaseAccessAttempts, 0);

    console.log(
        "REJECTION BEFORE DATABASE ACCESS: PASSED",
    );

    console.log("Business audit unit tests: PASSED");
}

testAuthorization().catch((error: unknown) => {
    console.error("Business audit unit tests: FAILED");
    console.error(error);

    process.exitCode = 1;
});

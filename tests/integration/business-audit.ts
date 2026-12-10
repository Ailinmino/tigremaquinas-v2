import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

import { Prisma } from "../../app/generated/prisma/client";

import { prisma } from "../../app/service/database.server";

import {
    runInTransaction,
} from "../../app/business/common/transaction.server";

import {
    recordApprovedAudit,
    recordPendingAudit,
} from "../../app/business/common/audit.server";

import {
    createCategorySnapshot,
    createProductSnapshot,
    createMediaSnapshot,
    createProductCompatibilitySnapshot,
} from "../../app/business/common/audit-snapshot.server";

import {
    assertConditionalUpdate,
} from "../../app/business/common/concurrency.server";

import {
    BusinessRuleError,
} from "../../app/domain/errors/business-error";

import {
    ProductType,
    StorageType,
    MediaType,
    UserRole,
    EntityType,
    AuditAction,
    AuditStatus,
} from "../../app/domain/enums";

async function main(): Promise<void> {
    console.log("Starting business audit integration tests...");

    await prisma.$connect();

    // DATABASE SAFETY CHECK

    const [connection] = await prisma.$queryRaw<
        {
            databaseName: string;
            databaseUser: string;
        }[]
    >`
        SELECT
            DATABASE() AS databaseName,
            CURRENT_USER() AS databaseUser
    `;

    assert.ok(connection);

    assert.equal(
        connection.databaseName,
        "tigre_web_v2_local",
    );

    assert.equal(
        connection.databaseUser,
        "tigre_app_v2@127.0.0.1",
    );

    const prefix = `business-audit-${randomUUID()}`;

    const adminEmail = `${prefix}-admin@example.invalid`;
    const collaboratorEmail =
        `${prefix}-collaborator@example.invalid`;

    const categorySlug = `${prefix}-category`;
    const accessoryCategorySlug = `${prefix}-accessories`;

    const productSlug = `${prefix}-machine`;
    const componentSlug = `${prefix}-component`;
    const pendingProductSlug = `${prefix}-pending`;

    const mediaName = `${prefix}-image`;
    const originalStorageKey =
        `private/test/${prefix}-original.webp`;

    const newStorageKey =
        `private/test/${prefix}-replacement.webp`;

    try {
        // CREATE TEST FIXTURES

        const fixtures = await runInTransaction(
            async (tx) => {
                const admin = await tx.user.create({
                    data: {
                        name: "Audit Test Administrator",
                        email: adminEmail,
                        passwordHash: "NOT_A_REAL_PASSWORD_HASH",
                        role: UserRole.ADMIN,
                        isActive: true,
                    },
                });

                const collaborator = await tx.user.create({
                    data: {
                        name: "Audit Test Collaborator",
                        email: collaboratorEmail,
                        passwordHash: "NOT_A_REAL_PASSWORD_HASH",
                        role: UserRole.COLLABORATOR,
                        isActive: true,
                    },
                });

                const category = await tx.category.create({
                    data: {
                        name: `${prefix}-machines`,
                        slug: categorySlug,
                        productType: ProductType.MACHINE,
                    },
                });

                const accessoryCategory =
                    await tx.category.create({
                        data: {
                            name: `${prefix}-accessories`,
                            slug: accessoryCategorySlug,
                            productType: ProductType.ACCESSORY,
                        },
                    });

                const product = await tx.product.create({
                    data: {
                        categoryId: category.id,
                        name: "Audit test machine",
                        slug: productSlug,
                        description: "Original description",
                    },
                });

                const component = await tx.product.create({
                    data: {
                        categoryId: accessoryCategory.id,
                        name: "Audit test component",
                        slug: componentSlug,
                        description: "Test component",
                    },
                });

                const media = await tx.media.create({
                    data: {
                        name: mediaName,
                        storageKey: originalStorageKey,
                        storageType: StorageType.LOCAL,
                        type: MediaType.IMAGE,
                        mimeType: "image/webp",
                        fileSize: 102400n,
                    },
                });

                return {
                    admin: {
                        id: admin.id,
                        role: admin.role,
                        isActive: admin.isActive,
                    },
                    collaborator: {
                        id: collaborator.id,
                        role: collaborator.role,
                        isActive: collaborator.isActive,
                    },
                    category,
                    product,
                    component,
                    media,
                };
            },
        );

        // AUD-01: APPROVED CREATE

        const createAuditId = await runInTransaction(
            async (tx) => {
                return recordApprovedAudit(
                    tx,
                    fixtures.admin,
                    {
                        scope: "CATEGORY",
                        entityId: fixtures.category.id,
                        action: AuditAction.CREATE,
                        previousData: null,
                        newData: createCategorySnapshot(
                            fixtures.category,
                        ),
                        baseVersion: null,
                    },
                );
            },
        );

        const createAudit =
            await prisma.auditLog.findUniqueOrThrow({
                where: { id: createAuditId },
            });

        assert.equal(createAudit.status, AuditStatus.APPROVED);
        assert.equal(createAudit.action, AuditAction.CREATE);
        assert.equal(createAudit.entityType, EntityType.CATEGORY);

        assert.equal(
            createAudit.entityId,
            fixtures.category.id,
        );

        assert.equal(createAudit.userId, fixtures.admin.id);
        assert.equal(createAudit.reviewerId, fixtures.admin.id);
        assert.equal(createAudit.previousData, null);
        assert.equal(createAudit.baseVersion, null);
        assert.equal(createAudit.comment, null);
        assert.ok(createAudit.reviewedAt instanceof Date);

        assert.deepEqual(
            createAudit.newData,
            createCategorySnapshot(fixtures.category),
        );

        console.log("AUD-01 APPROVED CREATE: PASSED");

        // AUD-02: APPROVED UPDATE

        const updatedCategoryName = `${prefix}-updated`;

        const updateAuditId = await runInTransaction(
            async (tx) => {
                const before =
                    await tx.category.findUniqueOrThrow({
                        where: { id: fixtures.category.id },
                    });

                const result = await tx.category.updateMany({
                    where: {
                        id: before.id,
                        version: before.version,
                    },
                    data: {
                        name: updatedCategoryName,
                        version: { increment: 1 },
                    },
                });

                assertConditionalUpdate(result.count);

                const after =
                    await tx.category.findUniqueOrThrow({
                        where: { id: before.id },
                    });

                return recordApprovedAudit(
                    tx,
                    fixtures.admin,
                    {
                        scope: "CATEGORY",
                        entityId: before.id,
                        action: AuditAction.UPDATE,
                        previousData:
                            createCategorySnapshot(before),
                        newData:
                            createCategorySnapshot(after),
                        baseVersion: before.version,
                    },
                );
            },
        );

        const updatedCategory =
            await prisma.category.findUniqueOrThrow({
                where: { id: fixtures.category.id },
            });

        const updateAudit =
            await prisma.auditLog.findUniqueOrThrow({
                where: { id: updateAuditId },
            });

        assert.equal(updatedCategory.name, updatedCategoryName);
        assert.equal(updatedCategory.version, 2);
        assert.equal(updateAudit.action, AuditAction.UPDATE);
        assert.equal(updateAudit.status, AuditStatus.APPROVED);
        assert.equal(updateAudit.baseVersion, 1);

        assert.deepEqual(
            updateAudit.previousData,
            createCategorySnapshot(fixtures.category),
        );

        assert.deepEqual(
            updateAudit.newData,
            createCategorySnapshot(updatedCategory),
        );

        console.log("AUD-02 APPROVED UPDATE: PASSED");

        // AUD-03: APPROVED LOGICAL DELETE

        const deleteAuditId = await runInTransaction(
            async (tx) => {
                const before =
                    await tx.category.findUniqueOrThrow({
                        where: { id: fixtures.category.id },
                    });

                const result = await tx.category.updateMany({
                    where: {
                        id: before.id,
                        version: before.version,
                    },
                    data: {
                        isActive: false,
                        version: { increment: 1 },
                    },
                });

                assertConditionalUpdate(result.count);

                const after =
                    await tx.category.findUniqueOrThrow({
                        where: { id: before.id },
                    });

                return recordApprovedAudit(
                    tx,
                    fixtures.admin,
                    {
                        scope: "CATEGORY",
                        entityId: before.id,
                        action: AuditAction.DELETE,
                        previousData:
                            createCategorySnapshot(before),
                        newData:
                            createCategorySnapshot(after),
                        baseVersion: before.version,
                    },
                );
            },
        );

        const deactivatedCategory =
            await prisma.category.findUniqueOrThrow({
                where: { id: fixtures.category.id },
            });

        const deleteAudit =
            await prisma.auditLog.findUniqueOrThrow({
                where: { id: deleteAuditId },
            });

        assert.equal(deactivatedCategory.isActive, false);
        assert.equal(deactivatedCategory.version, 3);
        assert.equal(deleteAudit.action, AuditAction.DELETE);
        assert.equal(deleteAudit.status, AuditStatus.APPROVED);
        assert.equal(deleteAudit.baseVersion, 2);

        assert.deepEqual(
            deleteAudit.previousData,
            createCategorySnapshot(updatedCategory),
        );

        assert.deepEqual(
            deleteAudit.newData,
            createCategorySnapshot(deactivatedCategory),
        );

        console.log("AUD-03 APPROVED LOGICAL DELETE: PASSED");

        // AUD-04: PENDING CREATE

        const proposedProduct = {
            name: "Proposed audit test machine",
            slug: pendingProductSlug,
            categoryId: fixtures.component.categoryId,
            description: "Proposed product description",
        };

        const pendingCreateId = await runInTransaction(
            async (tx) => {
                return recordPendingAudit(
                    tx,
                    fixtures.collaborator,
                    {
                        scope: "PRODUCT",
                        entityId: null,
                        action: AuditAction.CREATE,
                        previousData: null,
                        newData: proposedProduct,
                        baseVersion: null,
                    },
                );
            },
        );

        const pendingCreate =
            await prisma.auditLog.findUniqueOrThrow({
                where: { id: pendingCreateId },
            });

        assert.equal(pendingCreate.status, AuditStatus.PENDING);
        assert.equal(pendingCreate.action, AuditAction.CREATE);
        assert.equal(pendingCreate.entityType, EntityType.PRODUCT);

        assert.equal(
            pendingCreate.userId,
            fixtures.collaborator.id,
        );

        assert.equal(pendingCreate.entityId, null);
        assert.equal(pendingCreate.reviewerId, null);
        assert.equal(pendingCreate.reviewedAt, null);
        assert.equal(pendingCreate.previousData, null);
        assert.equal(pendingCreate.baseVersion, null);
        assert.equal(pendingCreate.comment, null);

        assert.deepEqual(
            pendingCreate.newData,
            proposedProduct,
        );

        const proposedProductCount = await prisma.product.count({
            where: { slug: pendingProductSlug },
        });

        assert.equal(proposedProductCount, 0);

        console.log("AUD-04 PENDING CREATE: PASSED");

        // AUD-05: PENDING UPDATE WITHOUT ENTITY CHANGES

        const previousProduct =
            createProductSnapshot(fixtures.product);

        const proposedUpdate = {
            ...previousProduct,
            description: "Proposed updated description",
        };

        const pendingUpdateId = await runInTransaction(
            async (tx) => {
                return recordPendingAudit(
                    tx,
                    fixtures.collaborator,
                    {
                        scope: "PRODUCT",
                        entityId: fixtures.product.id,
                        action: AuditAction.UPDATE,
                        previousData: previousProduct,
                        newData: proposedUpdate,
                        baseVersion: fixtures.product.version,
                    },
                );
            },
        );

        const pendingUpdate =
            await prisma.auditLog.findUniqueOrThrow({
                where: { id: pendingUpdateId },
            });

        const unchangedProduct =
            await prisma.product.findUniqueOrThrow({
                where: { id: fixtures.product.id },
            });

        assert.equal(pendingUpdate.status, AuditStatus.PENDING);
        assert.equal(pendingUpdate.reviewerId, null);
        assert.equal(pendingUpdate.reviewedAt, null);

        assert.equal(
            pendingUpdate.baseVersion,
            fixtures.product.version,
        );

        assert.deepEqual(
            pendingUpdate.previousData,
            previousProduct,
        );

        assert.deepEqual(
            pendingUpdate.newData,
            proposedUpdate,
        );

        assert.deepEqual(
            createProductSnapshot(unchangedProduct),
            previousProduct,
        );

        console.log("AUD-05 PENDING UPDATE: PASSED");

        // AUD-06: MEDIA STORAGE REFERENCE PRESERVATION

        const mediaAuditId = await runInTransaction(
            async (tx) => {
                const before =
                    await tx.media.findUniqueOrThrow({
                        where: { id: fixtures.media.id },
                    });

                const result = await tx.media.updateMany({
                    where: {
                        id: before.id,
                        version: before.version,
                    },
                    data: {
                        storageKey: newStorageKey,
                        fileSize: 204800n,
                        version: { increment: 1 },
                    },
                });

                assertConditionalUpdate(result.count);

                const after =
                    await tx.media.findUniqueOrThrow({
                        where: { id: before.id },
                    });

                return recordApprovedAudit(
                    tx,
                    fixtures.admin,
                    {
                        scope: "MEDIA",
                        entityId: before.id,
                        action: AuditAction.UPDATE,
                        previousData:
                            createMediaSnapshot(before),
                        newData:
                            createMediaSnapshot(after),
                        baseVersion: before.version,
                    },
                );
            },
        );

        const mediaAudit =
            await prisma.auditLog.findUniqueOrThrow({
                where: { id: mediaAuditId },
            });

        const updatedMedia =
            await prisma.media.findUniqueOrThrow({
                where: { id: fixtures.media.id },
            });

        assert.equal(mediaAudit.entityType, EntityType.MEDIA);
        assert.equal(mediaAudit.status, AuditStatus.APPROVED);

        assert.equal(updatedMedia.storageKey, newStorageKey);
        assert.equal(updatedMedia.version, 2);
        assert.equal(updatedMedia.fileSize, 204800n);

        assert.deepEqual(
            mediaAudit.previousData,
            createMediaSnapshot(fixtures.media),
        );

        assert.deepEqual(
            mediaAudit.newData,
            createMediaSnapshot(updatedMedia),
        );

        console.log("AUD-06 MEDIA STORAGE REFERENCES: PASSED");

        // AUD-07: COMPATIBILITY AUDIT

        const compatibilityAuditId = await runInTransaction(
            async (tx) => {
                const machine =
                    await tx.product.findUniqueOrThrow({
                        where: { id: fixtures.product.id },
                    });

                const component =
                    await tx.product.findUniqueOrThrow({
                        where: { id: fixtures.component.id },
                    });

                const machineUpdate =
                    await tx.product.updateMany({
                        where: {
                            id: machine.id,
                            version: machine.version,
                        },
                        data: {
                            version: { increment: 1 },
                        },
                    });

                assertConditionalUpdate(machineUpdate.count);

                const componentUpdate =
                    await tx.product.updateMany({
                        where: {
                            id: component.id,
                            version: component.version,
                        },
                        data: {
                            version: { increment: 1 },
                        },
                    });

                assertConditionalUpdate(componentUpdate.count);

                const compatibility =
                    await tx.productCompatibility.create({
                        data: {
                            machineId: machine.id,
                            componentId: component.id,
                        },
                    });

                return recordApprovedAudit(
                    tx,
                    fixtures.admin,
                    {
                        scope: "PRODUCT_COMPATIBILITY",
                        entityId: machine.id,
                        action: AuditAction.UPDATE,
                        previousData: {
                            scope: "PRODUCT_COMPATIBILITY",
                            operation: "ATTACH",
                            compatibility: null,
                            machineVersion: machine.version,
                            componentVersion: component.version,
                        },
                        newData: {
                            scope: "PRODUCT_COMPATIBILITY",
                            operation: "ATTACH",
                            compatibility:
                                createProductCompatibilitySnapshot(
                                    compatibility,
                                ),
                            machineVersion: machine.version + 1,
                            componentVersion: component.version + 1,
                        },
                        baseVersion: machine.version,
                    },
                );
            },
        );

        const compatibilityAudit =
            await prisma.auditLog.findUniqueOrThrow({
                where: { id: compatibilityAuditId },
            });

        const compatibility =
            await prisma.productCompatibility.findUnique({
                where: {
                    machineId_componentId: {
                        machineId: fixtures.product.id,
                        componentId: fixtures.component.id,
                    },
                },
            });

        const versionedMachine =
            await prisma.product.findUniqueOrThrow({
                where: { id: fixtures.product.id },
            });

        const versionedComponent =
            await prisma.product.findUniqueOrThrow({
                where: { id: fixtures.component.id },
            });

        assert.ok(compatibility);

        assert.equal(
            compatibilityAudit.entityType,
            EntityType.PRODUCT,
        );

        assert.equal(
            compatibilityAudit.entityId,
            fixtures.product.id,
        );

        assert.equal(
            compatibilityAudit.status,
            AuditStatus.APPROVED,
        );

        assert.equal(compatibilityAudit.baseVersion, 1);
        assert.equal(versionedMachine.version, 2);
        assert.equal(versionedComponent.version, 2);

        assert.deepEqual(
            compatibilityAudit.previousData,
            {
                scope: "PRODUCT_COMPATIBILITY",
                operation: "ATTACH",
                compatibility: null,
                machineVersion: 1,
                componentVersion: 1,
            },
        );

        assert.deepEqual(
            compatibilityAudit.newData,
            {
                scope: "PRODUCT_COMPATIBILITY",
                operation: "ATTACH",
                compatibility: {
                    machineId: fixtures.product.id,
                    componentId: fixtures.component.id,
                },
                machineVersion: 2,
                componentVersion: 2,
            },
        );

        console.log("AUD-07 COMPATIBILITY AUDIT: PASSED");

        // AUD-08: UNSAFE SNAPSHOT ROLLBACK

        const auditFilter = {
            userId: {
                in: [
                    fixtures.admin.id,
                    fixtures.collaborator.id,
                ],
            },
        };

        const originalAuditCount =
            await prisma.auditLog.count({
                where: auditFilter,
            });

        assert.equal(originalAuditCount, 7);

        await assert.rejects(
            () => runInTransaction(async (tx) => {
                await tx.category.update({
                    where: { id: fixtures.category.id },
                    data: {
                        name: `${prefix}-unsafe`,
                        version: { increment: 1 },
                    },
                });

                await recordApprovedAudit(
                    tx,
                    fixtures.admin,
                    {
                        scope: "CATEGORY",
                        entityId: fixtures.category.id,
                        action: AuditAction.UPDATE,
                        previousData:
                            createCategorySnapshot(
                                deactivatedCategory,
                            ),
                        newData: {
                            passwordHash: "TEST_SENSITIVE_VALUE",
                        },
                        baseVersion: 3,
                    },
                );
            }),
            BusinessRuleError,
        );

        const categoryAfterUnsafeAudit =
            await prisma.category.findUniqueOrThrow({
                where: { id: fixtures.category.id },
            });

        assert.deepEqual(
            createCategorySnapshot(categoryAfterUnsafeAudit),
            createCategorySnapshot(deactivatedCategory),
        );

        assert.equal(
            await prisma.auditLog.count({
                where: auditFilter,
            }),
            originalAuditCount,
        );

        console.log("AUD-08 UNSAFE SNAPSHOT ROLLBACK: PASSED");

        // AUD-09: DATABASE INTEGRITY ERROR ROLLBACK

        const temporaryActor = await prisma.user.create({
            data: {
                name: "Temporary audit actor",
                email: `${prefix}-temporary@example.invalid`,
                passwordHash: "NOT_A_REAL_PASSWORD_HASH",
                role: UserRole.ADMIN,
                isActive: true,
            },
        });

        await prisma.user.delete({
            where: { id: temporaryActor.id },
        });

        await assert.rejects(
            () => runInTransaction(async (tx) => {
                const changedCategory =
                    await tx.category.update({
                        where: { id: fixtures.category.id },
                        data: {
                            name: `${prefix}-integrity-error`,
                            version: { increment: 1 },
                        },
                    });

                await recordApprovedAudit(
                    tx,
                    {
                        id: temporaryActor.id,
                        role: UserRole.ADMIN,
                        isActive: true,
                    },
                    {
                        scope: "CATEGORY",
                        entityId: fixtures.category.id,
                        action: AuditAction.UPDATE,
                        previousData:
                            createCategorySnapshot(
                                deactivatedCategory,
                            ),
                        newData:
                            createCategorySnapshot(changedCategory),
                        baseVersion: 3,
                    },
                );
            }),
            (error: unknown) => {
                assert.ok(
                    error instanceof
                        Prisma.PrismaClientKnownRequestError,
                );

                assert.equal(error.code, "P2003");

                return true;
            },
        );

        const finalCategory =
            await prisma.category.findUniqueOrThrow({
                where: { id: fixtures.category.id },
            });

        assert.deepEqual(
            createCategorySnapshot(finalCategory),
            createCategorySnapshot(deactivatedCategory),
        );

        assert.equal(
            await prisma.auditLog.count({
                where: auditFilter,
            }),
            originalAuditCount,
        );

        console.log("AUD-09 INTEGRITY ERROR ROLLBACK: PASSED");

    } finally {
        // AUD-10: TEST DATA CLEANUP

        const testEmails = [
            adminEmail,
            collaboratorEmail,
            `${prefix}-temporary@example.invalid`,
        ];

        const testProductSlugs = [
            productSlug,
            componentSlug,
            pendingProductSlug,
        ];

        const testCategorySlugs = [
            categorySlug,
            accessoryCategorySlug,
        ];

        await runInTransaction(async (tx) => {
            const users = await tx.user.findMany({
                where: {
                    email: { in: testEmails },
                },
                select: { id: true },
            });

            const userIds = users.map((user) => user.id);

            const products = await tx.product.findMany({
                where: {
                    slug: { in: testProductSlugs },
                },
                select: { id: true },
            });

            const productIds =
                products.map((product) => product.id);

            await tx.auditLog.deleteMany({
                where: {
                    OR: [
                        { userId: { in: userIds } },
                        { reviewerId: { in: userIds } },
                    ],
                },
            });

            await tx.productCompatibility.deleteMany({
                where: {
                    OR: [
                        { machineId: { in: productIds } },
                        { componentId: { in: productIds } },
                    ],
                },
            });

            await tx.product.deleteMany({
                where: {
                    slug: { in: testProductSlugs },
                },
            });

            await tx.media.deleteMany({
                where: { name: mediaName },
            });

            await tx.category.deleteMany({
                where: {
                    slug: { in: testCategorySlugs },
                },
            });

            await tx.user.deleteMany({
                where: {
                    email: { in: testEmails },
                },
            });
        });

        assert.equal(
            await prisma.user.count({
                where: { email: { in: testEmails } },
            }),
            0,
        );

        assert.equal(
            await prisma.product.count({
                where: { slug: { in: testProductSlugs } },
            }),
            0,
        );

        assert.equal(
            await prisma.category.count({
                where: { slug: { in: testCategorySlugs } },
            }),
            0,
        );

        assert.equal(
            await prisma.media.count({
                where: { name: mediaName },
            }),
            0,
        );

        console.log("AUD-10 TEST DATA CLEANUP: PASSED");
    }

    console.log("Business audit integration tests: PASSED");
}

main()
    .catch((error: unknown) => {
        console.error(
            "Business audit integration tests: FAILED",
        );

        console.error(error);

        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();

        console.log("Database connection closed.");
    });

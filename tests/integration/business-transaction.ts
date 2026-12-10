import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

import { Prisma } from "../../app/generated/prisma/client";

import { prisma } from "../../app/service/database.server";

import {
    runInTransaction,
} from "../../app/business/common/transaction.server";

import {
    BusinessRuleError,
} from "../../app/domain/errors/business-error";

import {
    ProductType,
    UserRole,
    EntityType,
    AuditAction,
    AuditStatus,
} from "../../app/domain/enums";

async function main(): Promise<void> {
    console.log("Starting business transaction tests...");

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

    const prefix = `business-tx-${randomUUID()}`;

    const categorySlug = `${prefix}-category`;
    const userEmail = `${prefix}@example.invalid`;

    const initialName = `${prefix}-original`;
    const updatedName = `${prefix}-updated`;

    try {
        // BTX-01: TRANSACTION COMMIT AND RESULT

        const result = await runInTransaction(
            async (tx) => {
                const user = await tx.user.create({
                    data: {
                        name: "Business Transaction Test User",
                        email: userEmail,
                        passwordHash: "NOT_A_REAL_PASSWORD_HASH",
                        role: UserRole.ADMIN,
                        isActive: false,
                    },
                });

                const category = await tx.category.create({
                    data: {
                        name: initialName,
                        slug: categorySlug,
                        productType: ProductType.MACHINE,
                    },
                });

                return {
                    userId: user.id,
                    categoryId: category.id,
                };
            },
        );

        assert.ok(result.userId > 0);
        assert.ok(result.categoryId > 0);

        const originalCategory =
            await prisma.category.findUniqueOrThrow({
                where: {
                    id: result.categoryId,
                },
            });

        assert.equal(originalCategory.name, initialName);
        assert.equal(originalCategory.version, 1);

        console.log(
            "BTX-01 TRANSACTION COMMIT AND RESULT: PASSED",
        );

        // BTX-02: ATOMIC UPDATE AND AUDIT

        const updateResult = await runInTransaction(
            async (tx) => {
                const category = await tx.category.update({
                    where: {
                        id: result.categoryId,
                    },
                    data: {
                        name: updatedName,
                        version: {
                            increment: 1,
                        },
                    },
                });

                const audit = await tx.auditLog.create({
                    data: {
                        userId: result.userId,
                        reviewerId: result.userId,
                        entityType: EntityType.CATEGORY,
                        entityId: category.id,
                        action: AuditAction.UPDATE,
                        status: AuditStatus.APPROVED,
                        baseVersion: originalCategory.version,
                        previousData: {
                            name: originalCategory.name,
                            version: originalCategory.version,
                        },
                        newData: {
                            name: category.name,
                            version: category.version,
                        },
                        reviewedAt: new Date(),
                    },
                });

                return {
                    category,
                    auditId: audit.id,
                };
            },
        );

        const committedCategory =
            await prisma.category.findUniqueOrThrow({
                where: {
                    id: result.categoryId,
                },
            });

        const committedAudit =
            await prisma.auditLog.findUniqueOrThrow({
                where: {
                    id: updateResult.auditId,
                },
            });

        assert.equal(committedCategory.name, updatedName);
        assert.equal(committedCategory.version, 2);
        assert.equal(updateResult.category.version, 2);

        assert.equal(
            committedAudit.entityId,
            result.categoryId,
        );

        assert.equal(
            committedAudit.status,
            AuditStatus.APPROVED,
        );

        assert.equal(committedAudit.baseVersion, 1);

        assert.deepEqual(
            committedAudit.previousData,
            {
                name: initialName,
                version: 1,
            },
        );

        assert.deepEqual(
            committedAudit.newData,
            {
                name: updatedName,
                version: 2,
            },
        );

        console.log(
            "BTX-02 ATOMIC UPDATE AND AUDIT: PASSED",
        );

        // BTX-03: BUSINESS ERROR PROPAGATION

        const expectedError = new BusinessRuleError(
            "Expected transaction test rollback.",
        );

        await assert.rejects(
            () => runInTransaction(async (tx) => {
                const category = await tx.category.update({
                    where: {
                        id: result.categoryId,
                    },
                    data: {
                        name: `${prefix}-rollback`,
                        version: {
                            increment: 1,
                        },
                    },
                });

                await tx.auditLog.create({
                    data: {
                        userId: result.userId,
                        reviewerId: result.userId,
                        entityType: EntityType.CATEGORY,
                        entityId: category.id,
                        action: AuditAction.UPDATE,
                        status: AuditStatus.APPROVED,
                        baseVersion: 2,
                        previousData: {
                            name: updatedName,
                            version: 2,
                        },
                        newData: {
                            name: category.name,
                            version: category.version,
                        },
                        reviewedAt: new Date(),
                    },
                });

                throw expectedError;
            }),
            (error: unknown) => {
                assert.equal(error, expectedError);

                assert.ok(
                    error instanceof BusinessRuleError,
                );

                return true;
            },
        );

        console.log(
            "BTX-03 BUSINESS ERROR PROPAGATION: PASSED",
        );

        // BTX-04: COMPLETE BUSINESS ROLLBACK

        const categoryAfterRollback =
            await prisma.category.findUniqueOrThrow({
                where: {
                    id: result.categoryId,
                },
            });

        const auditsAfterRollback =
            await prisma.auditLog.findMany({
                where: {
                    userId: result.userId,
                },
            });

        assert.equal(
            categoryAfterRollback.name,
            updatedName,
        );

        assert.equal(
            categoryAfterRollback.version,
            2,
        );

        assert.equal(auditsAfterRollback.length, 1);

        assert.equal(
            auditsAfterRollback[0]?.id,
            updateResult.auditId,
        );

        console.log(
            "BTX-04 COMPLETE BUSINESS ROLLBACK: PASSED",
        );

        // BTX-05: PRISMA ERROR PROPAGATION

        await assert.rejects(
            () => runInTransaction(async (tx) => {
                await tx.category.update({
                    where: {
                        id: result.categoryId,
                    },
                    data: {
                        name: `${prefix}-integrity-error`,
                        version: {
                            increment: 1,
                        },
                    },
                });

                // Invalid audit author:
                // the foreign key must reject this insert.

                await tx.auditLog.create({
                    data: {
                        userId: 0,
                        entityType: EntityType.CATEGORY,
                        entityId: result.categoryId,
                        action: AuditAction.UPDATE,
                    },
                });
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

        console.log(
            "BTX-05 PRISMA ERROR PROPAGATION: PASSED",
        );

        // BTX-06: INTEGRITY ERROR ROLLBACK

        const finalCategory =
            await prisma.category.findUniqueOrThrow({
                where: {
                    id: result.categoryId,
                },
            });

        assert.equal(finalCategory.name, updatedName);
        assert.equal(finalCategory.version, 2);

        const finalAuditCount =
            await prisma.auditLog.count({
                where: {
                    userId: result.userId,
                },
            });

        assert.equal(finalAuditCount, 1);

        console.log(
            "BTX-06 INTEGRITY ERROR ROLLBACK: PASSED",
        );

    } finally {
        // BTX-07: TEST DATA CLEANUP

        await runInTransaction(async (tx) => {
            const testUser = await tx.user.findUnique({
                where: {
                    email: userEmail,
                },
                select: {
                    id: true,
                },
            });

            if (testUser) {
                await tx.auditLog.deleteMany({
                    where: {
                        userId: testUser.id,
                    },
                });

                await tx.user.delete({
                    where: {
                        id: testUser.id,
                    },
                });
            }

            await tx.category.deleteMany({
                where: {
                    slug: categorySlug,
                },
            });
        });

        const remainingCategories =
            await prisma.category.count({
                where: {
                    slug: categorySlug,
                },
            });

        const remainingUsers =
            await prisma.user.count({
                where: {
                    email: userEmail,
                },
            });

        assert.equal(remainingCategories, 0);
        assert.equal(remainingUsers, 0);

        console.log(
            "BTX-07 TEST DATA CLEANUP: PASSED",
        );
    }

    console.log("Business transaction tests: PASSED");
}

main()
    .catch((error: unknown) => {
        console.error(
            "Business transaction tests: FAILED",
        );

        console.error(error);

        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();

        console.log("Database connection closed.");
    });

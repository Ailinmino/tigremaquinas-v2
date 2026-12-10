import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

import { prisma } from "../../app/service/database.server";

import {
    runInTransaction,
    type TransactionClient,
} from "../../app/business/common/transaction.server";

import {
    validateExpectedVersion,
    assertExpectedVersion,
    assertVersionCanIncrement,
    assertConditionalUpdate,
} from "../../app/business/common/concurrency.server";

import {
    ConcurrencyError,
} from "../../app/domain/errors/business-error";

import {
    ProductType,
} from "../../app/domain/enums";

async function updateCategoryConditionally(
    tx: TransactionClient,
    id: number,
    expectedVersion: number,
    name: string,
): Promise<void> {
    validateExpectedVersion(expectedVersion);
    assertVersionCanIncrement(expectedVersion);

    const result = await tx.category.updateMany({
        where: {
            id,
            version: expectedVersion,
        },
        data: {
            name,
            version: {
                increment: 1,
            },
        },
    });

    assertConditionalUpdate(result.count);
}

async function incrementProductVersion(
    tx: TransactionClient,
    id: number,
    expectedVersion: number,
): Promise<void> {
    validateExpectedVersion(expectedVersion);
    assertVersionCanIncrement(expectedVersion);

    const result = await tx.product.updateMany({
        where: {
            id,
            version: expectedVersion,
        },
        data: {
            version: {
                increment: 1,
            },
        },
    });

    assertConditionalUpdate(result.count);
}

async function main(): Promise<void> {
    console.log("Starting business concurrency tests...");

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

    const prefix = `business-occ-${randomUUID()}`;

    const categorySlug = `${prefix}-category`;
    const accessoryCategorySlug = `${prefix}-accessories`;

    const machineSlug = `${prefix}-machine`;
    const componentSlug = `${prefix}-component`;

    const initialName = `${prefix}-original`;
    const updatedName = `${prefix}-updated`;

    const concurrentNameA = `${prefix}-concurrent-a`;
    const concurrentNameB = `${prefix}-concurrent-b`;

    try {
        // CREATE TEST DATA

        const testData = await runInTransaction(
            async (tx) => {
                const category = await tx.category.create({
                    data: {
                        name: initialName,
                        slug: categorySlug,
                        productType: ProductType.MACHINE,
                    },
                });

                const accessoryCategory =
                    await tx.category.create({
                        data: {
                            name: accessoryCategorySlug,
                            slug: accessoryCategorySlug,
                            productType: ProductType.ACCESSORY,
                        },
                    });

                const machine = await tx.product.create({
                    data: {
                        categoryId: category.id,
                        name: machineSlug,
                        slug: machineSlug,
                        description: "Concurrency test machine",
                    },
                });

                const component = await tx.product.create({
                    data: {
                        categoryId: accessoryCategory.id,
                        name: componentSlug,
                        slug: componentSlug,
                        description: "Concurrency test component",
                    },
                });

                return {
                    categoryId: category.id,
                    machineId: machine.id,
                    componentId: component.id,
                };
            },
        );

        // OCC-01: CURRENT VERSION UPDATE

        await runInTransaction(async (tx) => {
            await updateCategoryConditionally(
                tx,
                testData.categoryId,
                1,
                updatedName,
            );
        });

        const updatedCategory =
            await prisma.category.findUniqueOrThrow({
                where: {
                    id: testData.categoryId,
                },
            });

        assert.equal(updatedCategory.name, updatedName);
        assert.equal(updatedCategory.version, 2);

        console.log(
            "OCC-01 CURRENT VERSION UPDATE: PASSED",
        );

        // OCC-02: STALE VERSION REJECTION

        await assert.rejects(
            () => runInTransaction(async (tx) => {
                await updateCategoryConditionally(
                    tx,
                    testData.categoryId,
                    1,
                    `${prefix}-stale`,
                );
            }),
            ConcurrencyError,
        );

        const categoryAfterStaleAttempt =
            await prisma.category.findUniqueOrThrow({
                where: {
                    id: testData.categoryId,
                },
            });

        assert.equal(
            categoryAfterStaleAttempt.name,
            updatedName,
        );

        assert.equal(
            categoryAfterStaleAttempt.version,
            2,
        );

        console.log(
            "OCC-02 STALE VERSION REJECTION: PASSED",
        );

        // OCC-03: CONCURRENT UPDATES

        const concurrentResults =
            await Promise.allSettled([
                runInTransaction(async (tx) => {
                    await updateCategoryConditionally(
                        tx,
                        testData.categoryId,
                        2,
                        concurrentNameA,
                    );
                }),

                runInTransaction(async (tx) => {
                    await updateCategoryConditionally(
                        tx,
                        testData.categoryId,
                        2,
                        concurrentNameB,
                    );
                }),
            ]);

        const successfulResults =
            concurrentResults.filter(
                (result) => result.status === "fulfilled",
            );

        const rejectedResults =
            concurrentResults.filter(
                (result) => result.status === "rejected",
            );

        assert.equal(successfulResults.length, 1);
        assert.equal(rejectedResults.length, 1);

        const rejectedResult = rejectedResults[0];

        assert.ok(rejectedResult);

        assert.ok(
            rejectedResult.reason instanceof ConcurrencyError,
        );

        console.log(
            "OCC-03 CONCURRENT UPDATES: PASSED",
        );

        // OCC-04: SINGLE COMMITTED UPDATE

        const categoryAfterConcurrency =
            await prisma.category.findUniqueOrThrow({
                where: {
                    id: testData.categoryId,
                },
            });

        const winningName =
            concurrentResults[0]?.status === "fulfilled"
                ? concurrentNameA
                : concurrentNameB;

        assert.equal(
            categoryAfterConcurrency.name,
            winningName,
        );

        assert.equal(
            categoryAfterConcurrency.version,
            3,
        );

        console.log(
            "OCC-04 SINGLE COMMITTED UPDATE: PASSED",
        );

        // OCC-05: TRANSACTION ROLLBACK

        await assert.rejects(
            () => runInTransaction(async (tx) => {
                await updateCategoryConditionally(
                    tx,
                    testData.categoryId,
                    3,
                    `${prefix}-rollback`,
                );

                await updateCategoryConditionally(
                    tx,
                    testData.categoryId,
                    3,
                    `${prefix}-invalid`,
                );
            }),
            ConcurrencyError,
        );

        const categoryAfterRollback =
            await prisma.category.findUniqueOrThrow({
                where: {
                    id: testData.categoryId,
                },
            });

        assert.equal(
            categoryAfterRollback.name,
            winningName,
        );

        assert.equal(
            categoryAfterRollback.version,
            3,
        );

        console.log(
            "OCC-05 TRANSACTION ROLLBACK: PASSED",
        );

        // OCC-06: MULTIPLE PRODUCT VERSIONS

        await runInTransaction(async (tx) => {
            const machine =
                await tx.product.findUniqueOrThrow({
                    where: {
                        id: testData.machineId,
                    },
                });

            const component =
                await tx.product.findUniqueOrThrow({
                    where: {
                        id: testData.componentId,
                    },
                });

            assertExpectedVersion(machine.version, 1);
            assertExpectedVersion(component.version, 1);

            await incrementProductVersion(
                tx,
                testData.machineId,
                1,
            );

            await incrementProductVersion(
                tx,
                testData.componentId,
                1,
            );

            await tx.productCompatibility.create({
                data: {
                    machineId: testData.machineId,
                    componentId: testData.componentId,
                },
            });
        });

        const machineAfterCompatibility =
            await prisma.product.findUniqueOrThrow({
                where: {
                    id: testData.machineId,
                },
            });

        const componentAfterCompatibility =
            await prisma.product.findUniqueOrThrow({
                where: {
                    id: testData.componentId,
                },
            });

        const compatibility =
            await prisma.productCompatibility.findUnique({
                where: {
                    machineId_componentId: {
                        machineId: testData.machineId,
                        componentId: testData.componentId,
                    },
                },
            });

        assert.ok(compatibility);

        assert.equal(
            machineAfterCompatibility.version,
            2,
        );

        assert.equal(
            componentAfterCompatibility.version,
            2,
        );

        console.log(
            "OCC-06 MULTIPLE PRODUCT VERSIONS: PASSED",
        );

        // OCC-07: MULTIPLE ENTITY ROLLBACK

        await assert.rejects(
            () => runInTransaction(async (tx) => {
                await tx.productCompatibility.delete({
                    where: {
                        machineId_componentId: {
                            machineId: testData.machineId,
                            componentId: testData.componentId,
                        },
                    },
                });

                await incrementProductVersion(
                    tx,
                    testData.machineId,
                    2,
                );

                // The component version is stale.

                await incrementProductVersion(
                    tx,
                    testData.componentId,
                    1,
                );
            }),
            ConcurrencyError,
        );

        const finalMachine =
            await prisma.product.findUniqueOrThrow({
                where: {
                    id: testData.machineId,
                },
            });

        const finalComponent =
            await prisma.product.findUniqueOrThrow({
                where: {
                    id: testData.componentId,
                },
            });

        const finalCompatibility =
            await prisma.productCompatibility.findUnique({
                where: {
                    machineId_componentId: {
                        machineId: testData.machineId,
                        componentId: testData.componentId,
                    },
                },
            });

        assert.equal(finalMachine.version, 2);
        assert.equal(finalComponent.version, 2);
        assert.ok(finalCompatibility);

        console.log(
            "OCC-07 MULTIPLE ENTITY ROLLBACK: PASSED",
        );

    } finally {
        // OCC-08: CLEANUP TEST DATA

        await runInTransaction(async (tx) => {
            const machine = await tx.product.findUnique({
                where: {
                    slug: machineSlug,
                },
                select: {
                    id: true,
                },
            });

            const component = await tx.product.findUnique({
                where: {
                    slug: componentSlug,
                },
                select: {
                    id: true,
                },
            });

            if (machine && component) {
                await tx.productCompatibility.deleteMany({
                    where: {
                        machineId: machine.id,
                        componentId: component.id,
                    },
                });
            }

            await tx.product.deleteMany({
                where: {
                    slug: {
                        in: [machineSlug, componentSlug],
                    },
                },
            });

            await tx.category.deleteMany({
                where: {
                    slug: {
                        in: [
                            categorySlug,
                            accessoryCategorySlug,
                        ],
                    },
                },
            });
        });

        const remainingProducts =
            await prisma.product.count({
                where: {
                    slug: {
                        in: [machineSlug, componentSlug],
                    },
                },
            });

        const remainingCategories =
            await prisma.category.count({
                where: {
                    slug: {
                        in: [
                            categorySlug,
                            accessoryCategorySlug,
                        ],
                    },
                },
            });

        assert.equal(remainingProducts, 0);
        assert.equal(remainingCategories, 0);

        console.log(
            "OCC-08 TEST DATA CLEANUP: PASSED",
        );
    }

    console.log("Business concurrency tests: PASSED");
}

main()
    .catch((error: unknown) => {
        console.error(
            "Business concurrency tests: FAILED",
        );

        console.error(error);

        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();

        console.log("Database connection closed.");
    });

import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { Prisma } from "../../app/generated/prisma/client";
import { prisma } from "../../app/service/database.server";

const rollbackSignal = new Error("EXPECTED_TEST_ROLLBACK");

let passedTests = 0;

function passed(test: string): void {
    passedTests++;
    console.log(`${test}: PASSED`);
}

async function expectPrismaError(
    test: string,
    expectedCode: string,
    operation: () => Promise<unknown>
): Promise<void> {
    try {
        await operation();
    } catch (error: unknown) {
        assert.ok(
            error instanceof Prisma.PrismaClientKnownRequestError,
            `${test}: Unexpected error type`
        );

        assert.equal(
            error.code,
            expectedCode,
            `${test}: Unexpected Prisma error code`
        );

        passed(`${test} (${expectedCode})`);
        return;
    }

    throw new Error(`${test}: Expected error did not occur.`);
}

async function main(): Promise<void> {
    console.log("Starting database integrity tests...");

    await prisma.$connect();

    const [connection] = await prisma.$queryRaw<
        { databaseName: string; databaseUser: string }[]
    >`
        SELECT
            DATABASE() AS databaseName,
            CURRENT_USER() AS databaseUser
    `;

    assert.equal(
        connection.databaseName,
        "tigre_web_v2_local"
    );

    assert.equal(
        connection.databaseUser,
        "tigre_app_v2@127.0.0.1"
    );

    const prefix = `test-${randomUUID()}`;

    const getCounts = async () => ({
        categories: await prisma.category.count(),
        products: await prisma.product.count(),
        media: await prisma.media.count(),
        productMedia: await prisma.productMedia.count(),
        productCompatibilities:
            await prisma.productCompatibility.count(),
        users: await prisma.user.count(),
        auditLogs: await prisma.auditLog.count(),
    });

    const initialCounts = await getCounts();

    try {
        await prisma.$transaction(async (tx) => {

            // TEST DATA: CATEGORIES

            const machineCategory = await tx.category.create({
                data: {
                    name: `${prefix}-machines`,
                    slug: `${prefix}-machines`,
                    productType: "MACHINE",
                },
            });

            const accessoryCategory = await tx.category.create({
                data: {
                    name: `${prefix}-accessories`,
                    slug: `${prefix}-accessories`,
                    productType: "ACCESSORY",
                },
            });

            // INT-01: DUPLICATE CATEGORY SLUG

            await expectPrismaError(
                "INT-01 Duplicate category slug",
                "P2002",
                () => tx.category.create({
                    data: {
                        name: `${prefix}-duplicate`,
                        slug: machineCategory.slug,
                        productType: "MACHINE",
                    },
                })
            );

            // INT-02: DUPLICATE CATEGORY TYPE AND NAME

            await expectPrismaError(
                "INT-02 Duplicate category type and name",
                "P2002",
                () => tx.category.create({
                    data: {
                        name: machineCategory.name,
                        slug: `${prefix}-another-slug`,
                        productType: "MACHINE",
                    },
                })
            );

            // INT-03: INVALID CATEGORY FOREIGN KEY

            await expectPrismaError(
                "INT-03 Invalid product category",
                "P2003",
                () => tx.product.create({
                    data: {
                        categoryId: 0,
                        name: `${prefix}-invalid-product`,
                        slug: `${prefix}-invalid-product`,
                        description: "Integration test",
                    },
                })
            );

            // TEST DATA: PRODUCTS

            const machine = await tx.product.create({
                data: {
                    categoryId: machineCategory.id,
                    name: `${prefix}-machine`,
                    slug: `${prefix}-machine`,
                    description: "Integration test machine",
                },
            });

            const accessory = await tx.product.create({
                data: {
                    categoryId: accessoryCategory.id,
                    name: `${prefix}-accessory`,
                    slug: `${prefix}-accessory`,
                    description: "Integration test accessory",
                },
            });

            // INT-04: DUPLICATE PRODUCT SLUG

            await expectPrismaError(
                "INT-04 Duplicate product slug",
                "P2002",
                () => tx.product.create({
                    data: {
                        categoryId: machineCategory.id,
                        name: `${prefix}-duplicate-product`,
                        slug: machine.slug,
                        description: "Integration test",
                    },
                })
            );

            // INT-05: RESTRICT CATEGORY DELETE

            await expectPrismaError(
                "INT-05 Restricted category deletion",
                "P2003",
                () => tx.category.delete({
                    where: { id: machineCategory.id },
                })
            );

            // TEST DATA: MEDIA

            const media = await tx.media.create({
                data: {
                    name: `${prefix}-image`,
                    storageKey: `tests/${prefix}.webp`,
                    storageType: "LOCAL",
                    type: "IMAGE",
                    mimeType: "image/webp",
                    fileSize: 1024n,
                },
            });

            // INT-06: VALID PRODUCT MEDIA

            const association = await tx.productMedia.create({
                data: {
                    productId: machine.id,
                    mediaId: media.id,
                    isPrimary: true,
                },
            });

            assert.equal(association.productId, machine.id);
            assert.equal(association.mediaId, media.id);
            assert.equal(association.sortOrder, 1);
            assert.equal(association.isPrimary, true);

            passed("INT-06 Valid multimedia association");

            // INT-07: DUPLICATE PRODUCT MEDIA

            await expectPrismaError(
                "INT-07 Duplicate multimedia association",
                "P2002",
                () => tx.productMedia.create({
                    data: {
                        productId: machine.id,
                        mediaId: media.id,
                    },
                })
            );

            // INT-08: RESTRICT MEDIA DELETE

            await expectPrismaError(
                "INT-08 Restricted media deletion",
                "P2003",
                () => tx.media.delete({
                    where: { id: media.id },
                })
            );

            // INT-09: VALID PRODUCT COMPATIBILITY

            const compatibility =
                await tx.productCompatibility.create({
                    data: {
                        machineId: machine.id,
                        componentId: accessory.id,
                    },
                });

            assert.equal(compatibility.machineId, machine.id);
            assert.equal(
                compatibility.componentId,
                accessory.id
            );

            passed("INT-09 Valid product compatibility");

            // INT-10: DUPLICATE PRODUCT COMPATIBILITY

            await expectPrismaError(
                "INT-10 Duplicate product compatibility",
                "P2002",
                () => tx.productCompatibility.create({
                    data: {
                        machineId: machine.id,
                        componentId: accessory.id,
                    },
                })
            );

            // INT-11: RESTRICT PRODUCT DELETE

            await expectPrismaError(
                "INT-11 Restricted product deletion",
                "P2003",
                () => tx.product.delete({
                    where: { id: accessory.id },
                })
            );

            // TEST DATA: USER

            const user = await tx.user.create({
                data: {
                    name: "Integration Test User",
                    email: `${prefix}@example.invalid`,
                    passwordHash: "NOT_A_REAL_PASSWORD_HASH",
                    isActive: false,
                },
            });

            assert.equal(user.role, "COLLABORATOR");

            // INT-12: DUPLICATE USER EMAIL

            await expectPrismaError(
                "INT-12 Duplicate user email",
                "P2002",
                () => tx.user.create({
                    data: {
                        name: "Duplicate Integration User",
                        email: user.email,
                        passwordHash: "NOT_A_REAL_PASSWORD_HASH",
                        isActive: false,
                    },
                })
            );

            // INT-13: AUDIT LOG WITHOUT REVIEWER

            const audit = await tx.auditLog.create({
                data: {
                    userId: user.id,
                    entityType: "PRODUCT",
                    entityId: machine.id,
                    action: "UPDATE",
                    baseVersion: machine.version,
                    previousData: {
                        name: machine.name,
                    },
                    newData: {
                        name: "Updated integration product",
                    },
                },
            });

            assert.equal(audit.status, "PENDING");
            assert.equal(audit.reviewerId, null);
            assert.equal(audit.reviewedAt, null);

            passed("INT-13 Pending audit without reviewer");

            // INT-14: INVALID AUDIT AUTHOR

            await expectPrismaError(
                "INT-14 Invalid audit author",
                "P2003",
                () => tx.auditLog.create({
                    data: {
                        userId: 0,
                        entityType: "PRODUCT",
                        action: "CREATE",
                    },
                })
            );

            // INT-15: RESTRICT USER DELETE

            await expectPrismaError(
                "INT-15 Restricted user deletion",
                "P2003",
                () => tx.user.delete({
                    where: { id: user.id },
                })
            );

            // INT-16: JSON STORAGE AND RETRIEVAL

            const storedAudit = await tx.auditLog.findUnique({
                where: { id: audit.id },
            });

            assert.ok(storedAudit);

            assert.deepEqual(storedAudit.previousData, {
                name: machine.name,
            });

            assert.deepEqual(storedAudit.newData, {
                name: "Updated integration product",
            });

            passed("INT-16 JSON storage and retrieval");

            // INT-17: INTENTIONAL ROLLBACK

            throw rollbackSignal;

        }, {
            maxWait: 5000,
            timeout: 30000,
        });

        throw new Error("Expected rollback did not occur.");

    } catch (error: unknown) {
        if (error !== rollbackSignal) {
            throw error;
        }

        console.log("Transaction interrupted intentionally.");
    }

    const finalCounts = await getCounts();

    assert.deepEqual(finalCounts, initialCounts);

    passed("INT-17 Rollback and database cleanup");

    assert.equal(passedTests, 17);

    console.table(finalCounts);

    console.log(`Integrity tests passed: ${passedTests}/17`);
    console.log("Database integrity test: PASSED");
}

main()
    .catch((error: unknown) => {
        console.error("Database integrity test: FAILED");
        console.error(error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
        console.log("Database connection closed.");
    });
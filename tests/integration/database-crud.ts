import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { prisma } from "../../app/service/database.server";

const rollbackSignal = new Error("EXPECTED_TEST_ROLLBACK");

async function main(): Promise<void> {
    console.log("Starting database CRUD test...");

    await prisma.$connect();

    const [connection] = await prisma.$queryRaw<
        { databaseName: string; databaseUser: string }[]
    >`
        SELECT
            DATABASE() AS databaseName,
            CURRENT_USER() AS databaseUser
    `;

    assert.equal(connection.databaseName, "tigre_web_v2_local");
    assert.equal(connection.databaseUser, "tigre_app_v2@127.0.0.1");

    const testSlug = `integration-test-${randomUUID()}`;

    try {
        await prisma.$transaction(async (tx) => {

            // CREATE
            const created = await tx.category.create({
                data: {
                    name: testSlug,
                    slug: testSlug,
                    productType: "MACHINE",
                },
            });

            assert.ok(created.id > 0);
            assert.equal(created.isActive, true);
            assert.equal(created.sortOrder, 1);
            assert.equal(created.version, 1);

            console.log("CREATE: PASSED");

            // READ
            const found = await tx.category.findUnique({
                where: { id: created.id },
            });

            assert.ok(found);
            assert.equal(found.slug, testSlug);
            assert.equal(found.productType, "MACHINE");

            console.log("READ: PASSED");

            // UPDATE
            const updated = await tx.category.update({
                where: { id: created.id },
                data: {
                    name: "Integration Test Updated",
                    isActive: false,
                    version: { increment: 1 },
                },
            });

            assert.equal(updated.name, "Integration Test Updated");
            assert.equal(updated.isActive, false);
            assert.equal(updated.version, 2);

            console.log("UPDATE: PASSED");

            // DELETE
            await tx.category.delete({
                where: { id: created.id },
            });

            const deleted = await tx.category.findUnique({
                where: { id: created.id },
            });

            assert.equal(deleted, null);

            console.log("DELETE: PASSED");

            // ROLLBACK TEST
            await tx.category.create({
                data: {
                    name: testSlug,
                    slug: testSlug,
                    productType: "MACHINE",
                },
            });

            throw rollbackSignal;
        });

        throw new Error("Expected rollback did not occur.");

    } catch (error: unknown) {
        if (error !== rollbackSignal) {
            throw error;
        }

        console.log("Transaction interrupted intentionally.");
    }

    const remaining = await prisma.category.count({
        where: { slug: testSlug },
    });

    assert.equal(remaining, 0);

    console.log("ROLLBACK: PASSED");
    console.log("Database CRUD test: PASSED");
}

main()
    .catch((error: unknown) => {
        console.error("Database CRUD test: FAILED");
        console.error(error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
        console.log("Database connection closed.");
    });
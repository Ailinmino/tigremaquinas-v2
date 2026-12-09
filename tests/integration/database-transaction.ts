import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { prisma } from "../../app/service/database.server";

async function main(): Promise<void> {
    console.log("Starting database transaction test...");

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

    const prefix = `transaction-test-${randomUUID()}`;

    const categorySlug = `${prefix}-category`;
    const productSlug = `${prefix}-product`;

    try {
        // TRANSACTION COMMIT

        const result = await prisma.$transaction(
            async (tx) => {
                const category = await tx.category.create({
                    data: {
                        name: categorySlug,
                        slug: categorySlug,
                        productType: "MACHINE",
                    },
                });

                const product = await tx.product.create({
                    data: {
                        categoryId: category.id,
                        name: productSlug,
                        slug: productSlug,
                        description: "Transaction integration test",
                    },
                });

                return { category, product };
            }
        );

        console.log("TRANSACTION COMMIT: PASSED");

        // RECONNECT

        await prisma.$disconnect();
        await prisma.$connect();

        console.log("RECONNECTION: PASSED");

        // VERIFY PERSISTED DATA

        const storedCategory =
            await prisma.category.findUnique({
                where: { id: result.category.id },
            });

        assert.ok(storedCategory);
        assert.equal(storedCategory.slug, categorySlug);

        const storedProduct =
            await prisma.product.findUnique({
                where: { id: result.product.id },
                include: { category: true },
            });

        assert.ok(storedProduct);
        assert.equal(storedProduct.slug, productSlug);
        assert.equal(
            storedProduct.categoryId,
            storedCategory.id
        );

        assert.equal(
            storedProduct.category.slug,
            categorySlug
        );

        console.log("CATEGORY PERSISTENCE: PASSED");
        console.log("PRODUCT PERSISTENCE: PASSED");
        console.log("RELATIONSHIP PERSISTENCE: PASSED");

    } finally {
        // CLEANUP TEST DATA

        await prisma.$transaction(async (tx) => {
            await tx.product.deleteMany({
                where: { slug: productSlug },
            });

            await tx.category.deleteMany({
                where: { slug: categorySlug },
            });
        });

        const remainingCategories =
            await prisma.category.count({
                where: { slug: categorySlug },
            });

        const remainingProducts =
            await prisma.product.count({
                where: { slug: productSlug },
            });

        assert.equal(remainingCategories, 0);
        assert.equal(remainingProducts, 0);

        console.log("CLEANUP COMMIT: PASSED");
    }

    console.log("Database transaction test: PASSED");
}

main()
    .catch((error: unknown) => {
        console.error("Database transaction test: FAILED");
        console.error(error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
        console.log("Database connection closed.");
    });
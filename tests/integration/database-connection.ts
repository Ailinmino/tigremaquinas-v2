import { prisma } from "../../app/service/database.server";

type ConnectionInfo = {
    databaseName: string;
    databaseUser: string;
    serverVersion: string;
};

async function main(): Promise<void> {
    console.log("Starting database connection test...");

    await prisma.$connect();

    console.log("Database connection: OK");

    const [connectionInfo] = await prisma.$queryRaw<
        ConnectionInfo[]
    >`
        SELECT
            DATABASE() AS databaseName,
            CURRENT_USER() AS databaseUser,
            VERSION() AS serverVersion
    `;

    console.table(connectionInfo);

    if (
        connectionInfo.databaseName !== "tigre_web_v2_local" ||
        connectionInfo.databaseUser !== "tigre_app_v2@127.0.0.1"
    ) {
        throw new Error("Unexpected database or database user.");
    }

    const counts = {
        categories: await prisma.category.count(),
        products: await prisma.product.count(),
        media: await prisma.media.count(),
        productMedia: await prisma.productMedia.count(),
        productCompatibilities:
            await prisma.productCompatibility.count(),
        users: await prisma.user.count(),
        auditLogs: await prisma.auditLog.count(),
    };

    console.table(counts);

    console.log("Database connection test: PASSED");
}

main()
    .catch((error: unknown) => {
        console.error("Database connection test: FAILED");
        console.error(error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
        console.log("Database connection closed.");
    });
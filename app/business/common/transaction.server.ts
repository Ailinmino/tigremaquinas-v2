import type { Prisma } from "../../generated/prisma/client";

import { prisma } from "../../service/database.server";

export type TransactionClient = Prisma.TransactionClient;

export type TransactionOperation<TResult> = (
    tx: TransactionClient,
) => Promise<TResult>;

const TRANSACTION_MAX_WAIT_MS = 5000;
const TRANSACTION_TIMEOUT_MS = 10000;

export async function runInTransaction<TResult>(
    operation: TransactionOperation<TResult>,
): Promise<TResult> {
    return prisma.$transaction(
        async (tx) => operation(tx),
        {
            maxWait: TRANSACTION_MAX_WAIT_MS,
            timeout: TRANSACTION_TIMEOUT_MS,
        },
    );
}

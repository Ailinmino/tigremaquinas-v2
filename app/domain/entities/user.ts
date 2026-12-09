import type { User as PrismaUser } from "../../generated/prisma/browser";

export type User = Pick<
    PrismaUser,
    | "id"
    | "name"
    | "email"
    | "role"
    | "isActive"
    | "lastLoginAt"
    | "createdAt"
    | "updatedAt"
    | "version"
>;

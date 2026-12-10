import type { User } from "../entities/user";

export const Permission = {
    CATALOG_READ: "CATALOG_READ",
    CATEGORY_MANAGE: "CATEGORY_MANAGE",
    USER_MANAGE: "USER_MANAGE",
    PRODUCT_MANAGE: "PRODUCT_MANAGE",
    PRODUCT_PROPOSE: "PRODUCT_PROPOSE",
    MEDIA_MANAGE: "MEDIA_MANAGE",
    MEDIA_PROPOSE: "MEDIA_PROPOSE",
    COMPATIBILITY_MANAGE: "COMPATIBILITY_MANAGE",
    COMPATIBILITY_PROPOSE: "COMPATIBILITY_PROPOSE",
    AUDIT_READ_ALL: "AUDIT_READ_ALL",
    AUDIT_READ_CATALOG: "AUDIT_READ_CATALOG",
    AUDIT_READ_OWN: "AUDIT_READ_OWN",
    AUDIT_REVIEW: "AUDIT_REVIEW",
} as const;

export type Permission =
    typeof Permission[keyof typeof Permission];

export type UserContext = Readonly<
    Pick<
        User,
        | "id"
        | "role"
        | "isActive"
    >
>;

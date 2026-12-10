import type {
    AuditSnapshot,
} from "../../domain/entities/audit-log";

import type { Category } from "../../domain/entities/category";
import type { Product } from "../../domain/entities/product";
import type { Media } from "../../domain/entities/media";
import type { User } from "../../domain/entities/user";
import type { ProductMedia } from "../../domain/entities/product-media";

import type {
    ProductCompatibility,
} from "../../domain/entities/product-compatibility";

export function createCategorySnapshot(
    category: Category,
): AuditSnapshot {
    return {
        id: category.id,
        name: category.name,
        slug: category.slug,
        productType: category.productType,
        isActive: category.isActive,
        sortOrder: category.sortOrder,
        version: category.version,
    };
}

export function createProductSnapshot(
    product: Product,
): AuditSnapshot {
    return {
        id: product.id,
        categoryId: product.categoryId,
        name: product.name,
        slug: product.slug,
        description: product.description,
        isActive: product.isActive,
        version: product.version,
    };
}

export function createMediaSnapshot(
    media: Media,
): AuditSnapshot {
    return {
        id: media.id,
        name: media.name,
        storageKey: media.storageKey,
        storageType: media.storageType,
        type: media.type,
        mimeType: media.mimeType,
        fileSize: media.fileSize === null
            ? null
            : media.fileSize.toString(),
        isActive: media.isActive,
        version: media.version,
    };
}

export function createUserSnapshot(
    user: User,
): AuditSnapshot {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        version: user.version,
    };
}

export function createProductMediaSnapshot(
    association: ProductMedia,
): AuditSnapshot {
    return {
        productId: association.productId,
        mediaId: association.mediaId,
        sortOrder: association.sortOrder,
        isPrimary: association.isPrimary,
    };
}

export function createProductCompatibilitySnapshot(
    compatibility: ProductCompatibility,
): AuditSnapshot {
    return {
        machineId: compatibility.machineId,
        componentId: compatibility.componentId,
    };
}

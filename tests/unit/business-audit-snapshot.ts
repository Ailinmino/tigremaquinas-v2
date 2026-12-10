import assert from "node:assert/strict";

import type {
    AuditSnapshot,
} from "../../app/domain/entities/audit-log";

import type { Category } from "../../app/domain/entities/category";
import type { Product } from "../../app/domain/entities/product";
import type { Media } from "../../app/domain/entities/media";
import type { User } from "../../app/domain/entities/user";
import type { ProductMedia } from "../../app/domain/entities/product-media";

import type {
    ProductCompatibility,
} from "../../app/domain/entities/product-compatibility";

import {
    ProductType,
    StorageType,
    MediaType,
    UserRole,
} from "../../app/domain/enums";

import {
    createCategorySnapshot,
    createProductSnapshot,
    createMediaSnapshot,
    createUserSnapshot,
    createProductMediaSnapshot,
    createProductCompatibilitySnapshot,
} from "../../app/business/common/audit-snapshot.server";

const testDate = new Date("2026-12-09T12:00:00.000Z");

// TEST FIXTURES

const category: Category = {
    id: 1,
    name: "Helicoidales",
    slug: "helicoidales",
    productType: ProductType.MACHINE,
    isActive: true,
    sortOrder: 1,
    version: 3,
    createdAt: testDate,
    updatedAt: testDate,
};

const product: Product = {
    id: 10,
    categoryId: category.id,
    name: "H100",
    slug: "h100",
    description: "Cortadora helicoidal",
    isActive: true,
    version: 4,
    createdAt: testDate,
    updatedAt: testDate,
};

const media: Media = {
    id: 20,
    name: "H100 image",
    storageKey: "private/storage/h100.webp",
    storageType: StorageType.LOCAL,
    type: MediaType.IMAGE,
    mimeType: "image/webp",
    fileSize: 102400n,
    isActive: true,
    version: 2,
    createdAt: testDate,
    updatedAt: testDate,
};

const user: User = {
    id: 30,
    name: "Test Administrator",
    email: "admin@example.invalid",
    role: UserRole.ADMIN,
    isActive: true,
    version: 2,
    lastLoginAt: testDate,
    createdAt: testDate,
    updatedAt: testDate,
};

const association: ProductMedia = {
    productId: product.id,
    mediaId: media.id,
    sortOrder: 1,
    isPrimary: true,
};

const compatibility: ProductCompatibility = {
    machineId: product.id,
    componentId: 11,
};

// 01 - CATEGORY SNAPSHOT

const categorySnapshot =
    createCategorySnapshot(category);

assert.deepEqual(categorySnapshot, {
    id: 1,
    name: "Helicoidales",
    slug: "helicoidales",
    productType: ProductType.MACHINE,
    isActive: true,
    sortOrder: 1,
    version: 3,
});

console.log("CATEGORY SNAPSHOT: PASSED");

// 02 - PRODUCT SNAPSHOT

const productSnapshot =
    createProductSnapshot(product);

assert.deepEqual(productSnapshot, {
    id: 10,
    categoryId: 1,
    name: "H100",
    slug: "h100",
    description: "Cortadora helicoidal",
    isActive: true,
    version: 4,
});

console.log("PRODUCT SNAPSHOT: PASSED");

// 03 - LOCAL MEDIA SNAPSHOT

const mediaSnapshot =
    createMediaSnapshot(media);

assert.deepEqual(mediaSnapshot, {
    id: 20,
    name: "H100 image",
    storageKey: "private/storage/h100.webp",
    storageType: StorageType.LOCAL,
    type: MediaType.IMAGE,
    mimeType: "image/webp",
    fileSize: "102400",
    isActive: true,
    version: 2,
});

console.log("LOCAL MEDIA SNAPSHOT: PASSED");

// 04 - EXTERNAL MEDIA SNAPSHOT

const externalMedia: Media = {
    ...media,
    storageKey: "https://www.youtube.com/watch?v=test",
    storageType: StorageType.EXTERNAL,
    type: MediaType.VIDEO,
    mimeType: null,
    fileSize: null,
};

const externalSnapshot =
    createMediaSnapshot(externalMedia);

assert.equal(
    externalSnapshot.storageType,
    StorageType.EXTERNAL,
);

assert.equal(
    externalSnapshot.type,
    MediaType.VIDEO,
);

assert.equal(externalSnapshot.mimeType, null);
assert.equal(externalSnapshot.fileSize, null);

assert.equal(
    externalSnapshot.storageKey,
    externalMedia.storageKey,
);

console.log("EXTERNAL MEDIA SNAPSHOT: PASSED");

// 05 - USER SNAPSHOT

const userSnapshot =
    createUserSnapshot(user);

assert.deepEqual(userSnapshot, {
    id: 30,
    name: "Test Administrator",
    email: "admin@example.invalid",
    role: UserRole.ADMIN,
    isActive: true,
    version: 2,
});

console.log("USER SNAPSHOT: PASSED");

// 06 - PRODUCT MEDIA SNAPSHOT

const associationSnapshot =
    createProductMediaSnapshot(association);

assert.deepEqual(associationSnapshot, {
    productId: 10,
    mediaId: 20,
    sortOrder: 1,
    isPrimary: true,
});

console.log("PRODUCT MEDIA SNAPSHOT: PASSED");

// 07 - PRODUCT COMPATIBILITY SNAPSHOT

const compatibilitySnapshot =
    createProductCompatibilitySnapshot(compatibility);

assert.deepEqual(compatibilitySnapshot, {
    machineId: 10,
    componentId: 11,
});

console.log(
    "PRODUCT COMPATIBILITY SNAPSHOT: PASSED",
);

// 08 - PASSWORD HASH EXCLUSION

const userWithPasswordHash = {
    ...user,
    passwordHash: "TEST_SENSITIVE_HASH",
};

const safeUserSnapshot =
    createUserSnapshot(userWithPasswordHash);

assert.equal(
    Object.hasOwn(safeUserSnapshot, "passwordHash"),
    false,
);

assert.equal(
    JSON.stringify(safeUserSnapshot)
        .includes("TEST_SENSITIVE_HASH"),
    false,
);

console.log("PASSWORD HASH EXCLUSION: PASSED");

// 09 - ADDITIONAL SENSITIVE FIELD EXCLUSION

const userWithSensitiveData = {
    ...user,
    password: "TEST_PASSWORD",
    newPassword: "TEST_NEW_PASSWORD",
    sessionToken: "TEST_SESSION_TOKEN",
    apiKey: "TEST_API_KEY",
    credentials: {
        secret: "TEST_SECRET",
    },
};

const protectedSnapshot =
    createUserSnapshot(userWithSensitiveData);

assert.deepEqual(
    protectedSnapshot,
    userSnapshot,
);

const protectedJson =
    JSON.stringify(protectedSnapshot);

for (const sensitiveValue of [
    "TEST_PASSWORD",
    "TEST_NEW_PASSWORD",
    "TEST_SESSION_TOKEN",
    "TEST_API_KEY",
    "TEST_SECRET",
]) {
    assert.equal(
        protectedJson.includes(sensitiveValue),
        false,
    );
}

console.log(
    "ADDITIONAL SENSITIVE FIELD EXCLUSION: PASSED",
);

// 10 - INTERNAL STORAGE KEY PRESERVATION

assert.equal(
    mediaSnapshot.storageKey,
    media.storageKey,
);

console.log(
    "INTERNAL STORAGE KEY PRESERVATION: PASSED",
);

// 11 - BIGINT PRECISION PRESERVATION

const largeMedia: Media = {
    ...media,
    fileSize: 18446744073709551615n,
};

const largeMediaSnapshot =
    createMediaSnapshot(largeMedia);

assert.equal(
    largeMediaSnapshot.fileSize,
    "18446744073709551615",
);

console.log("BIGINT PRECISION PRESERVATION: PASSED");

// 12 - TIMESTAMP EXCLUSION

for (const snapshot of [
    categorySnapshot,
    productSnapshot,
    mediaSnapshot,
    userSnapshot,
]) {
    assert.equal(
        Object.hasOwn(snapshot, "createdAt"),
        false,
    );

    assert.equal(
        Object.hasOwn(snapshot, "updatedAt"),
        false,
    );
}

assert.equal(
    Object.hasOwn(userSnapshot, "lastLoginAt"),
    false,
);

console.log("TIMESTAMP EXCLUSION: PASSED");

// 13 - JSON SERIALIZATION

const allSnapshots: AuditSnapshot[] = [
    categorySnapshot,
    productSnapshot,
    mediaSnapshot,
    externalSnapshot,
    userSnapshot,
    associationSnapshot,
    compatibilitySnapshot,
    largeMediaSnapshot,
];

for (const snapshot of allSnapshots) {
    const serialized = JSON.stringify(snapshot);
    const deserialized = JSON.parse(serialized);

    assert.deepEqual(
        deserialized,
        snapshot,
    );
}

console.log("JSON SERIALIZATION: PASSED");

// 14 - SNAPSHOT INDEPENDENCE

const mutableCategory: Category = {
    ...category,
};

const historicalSnapshot =
    createCategorySnapshot(mutableCategory);

mutableCategory.name = "Updated category";
mutableCategory.version = 4;

assert.equal(
    historicalSnapshot.name,
    category.name,
);

assert.equal(
    historicalSnapshot.version,
    3,
);

console.log("SNAPSHOT INDEPENDENCE: PASSED");

// 15 - PREVIOUS AND NEW SNAPSHOTS

const previousSnapshot =
    createCategorySnapshot(category);

const newSnapshot =
    createCategorySnapshot({
        ...category,
        name: "Cortadoras helicoidales",
        version: 4,
    });

assert.equal(previousSnapshot.name, "Helicoidales");

assert.equal(
    newSnapshot.name,
    "Cortadoras helicoidales",
);

assert.equal(previousSnapshot.version, 3);
assert.equal(newSnapshot.version, 4);

console.log("PREVIOUS AND NEW SNAPSHOTS: PASSED");

// 16 - MEDIA METADATA UPDATE

const renamedMedia: Media = {
    ...media,
    name: "Updated media name",
    version: media.version + 1,
};

const renamedSnapshot =
    createMediaSnapshot(renamedMedia);

assert.equal(
    renamedSnapshot.storageKey,
    mediaSnapshot.storageKey,
);

assert.notEqual(
    renamedSnapshot.name,
    mediaSnapshot.name,
);

assert.equal(
    renamedSnapshot.version,
    media.version + 1,
);

console.log(
    "MEDIA METADATA UPDATE: PASSED",
);

// 17 - MEDIA FILE REPLACEMENT

const replacedMedia: Media = {
    ...media,
    storageKey: "private/storage/h100-new.webp",
    fileSize: 204800n,
    version: media.version + 1,
};

const replacedSnapshot =
    createMediaSnapshot(replacedMedia);

assert.notEqual(
    replacedSnapshot.storageKey,
    mediaSnapshot.storageKey,
);

assert.equal(
    mediaSnapshot.storageKey,
    "private/storage/h100.webp",
);

assert.equal(
    replacedSnapshot.storageKey,
    "private/storage/h100-new.webp",
);

assert.equal(
    replacedSnapshot.fileSize,
    "204800",
);

console.log(
    "MEDIA FILE REPLACEMENT: PASSED",
);

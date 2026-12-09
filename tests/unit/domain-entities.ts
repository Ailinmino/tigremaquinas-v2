import assert from "node:assert/strict";

import type { Category } from "../../app/domain/entities/category";
import type { Product } from "../../app/domain/entities/product";
import type { Media } from "../../app/domain/entities/media";
import type { ProductMedia } from "../../app/domain/entities/product-media";
import type { ProductCompatibility } from "../../app/domain/entities/product-compatibility";
import type { MediaDto } from "../../app/domain/contracts/media";
import type { User } from "../../app/domain/entities/user";
import type { UserDto } from "../../app/domain/contracts/user";
import type {
    AuditLog,
    AuditSnapshot,
} from "../../app/domain/entities/audit-log";
import type { AuditLogDto } from "../../app/domain/contracts/audit-log";
import {
    ProductType,
    StorageType,
    MediaType,
    UserRole,
    EntityType,
    AuditAction,
    AuditStatus,
} from "../../app/domain/enums";

// CATEGORY

const category: Category = {
    id: 1,
    name: "Cortadoras helicoidales",
    slug: "cortadoras-helicoidales",
    productType: ProductType.MACHINE,
    isActive: true,
    sortOrder: 1,
    createdAt: new Date("2026-12-09T00:00:00Z"),
    updatedAt: new Date("2026-12-09T00:00:00Z"),
    version: 1,
};

assert.equal(category.id, 1);
assert.equal(category.name, "Cortadoras helicoidales");
assert.equal(category.slug, "cortadoras-helicoidales");
assert.equal(category.productType, ProductType.MACHINE);
assert.equal(category.isActive, true);
assert.equal(category.sortOrder, 1);
assert.ok(category.createdAt instanceof Date);
assert.ok(category.updatedAt instanceof Date);
assert.equal(category.version, 1);

console.log("CATEGORY DOMAIN MODEL: PASSED");

// PRODUCT

const product: Product = {
    id: 1,
    categoryId: category.id,
    name: "H100",
    slug: "h100",
    description: "Cortadora helicoidal H100",
    isActive: false,
    createdAt: new Date("2026-12-09T00:00:00Z"),
    updatedAt: new Date("2026-12-09T00:00:00Z"),
    version: 1,
};

assert.equal(product.id, 1);
assert.equal(product.categoryId, category.id);
assert.equal(product.name, "H100");
assert.equal(product.slug, "h100");
assert.equal(product.description, "Cortadora helicoidal H100");
assert.equal(product.isActive, false);
assert.ok(product.createdAt instanceof Date);
assert.ok(product.updatedAt instanceof Date);
assert.equal(product.version, 1);

assert.equal("productType" in product, false);

console.log("PRODUCT DOMAIN MODEL: PASSED");

// MEDIA
const media: Media = {
    id: 1,
    name: "Ficha técnica H100",
    storageKey: "products/h100/ficha-tecnica.pdf",
    storageType: StorageType.LOCAL,
    type: MediaType.PDF,
    mimeType: "application/pdf",
    fileSize: 2500000n,
    isActive: true,
    createdAt: new Date("2026-12-09T00:00:00Z"),
    updatedAt: new Date("2026-12-09T00:00:00Z"),
    version: 1,
};

assert.equal(media.id, 1);
assert.equal(media.name, "Ficha técnica H100");
assert.equal(media.storageKey, "products/h100/ficha-tecnica.pdf");
assert.equal(media.storageType, StorageType.LOCAL);
assert.equal(media.type, MediaType.PDF);
assert.equal(media.mimeType, "application/pdf");
assert.equal(media.fileSize, 2500000n);
assert.equal(typeof media.fileSize, "bigint");
assert.equal(media.isActive, true);
assert.ok(media.createdAt instanceof Date);
assert.ok(media.updatedAt instanceof Date);
assert.equal(media.version, 1);

console.log("MEDIA DOMAIN MODEL: PASSED");

function serializeFileSize(value: bigint | null): string | null {
    return value === null ? null : value.toString();
}

// MEDIA DTO

const mediaDto: MediaDto = {
    id: media.id,
    name: media.name,
    storageType: media.storageType,
    type: media.type,
    mimeType: media.mimeType,
    fileSize: serializeFileSize(media.fileSize),
    isActive: media.isActive,
    createdAt: media.createdAt.toISOString(),
    updatedAt: media.updatedAt.toISOString(),
    version: media.version,
};

assert.equal(mediaDto.fileSize, "2500000");
assert.equal(typeof mediaDto.fileSize, "string");
assert.equal(mediaDto.createdAt, "2026-12-09T00:00:00.000Z");
assert.equal(mediaDto.updatedAt, "2026-12-09T00:00:00.000Z");
assert.equal("storageKey" in mediaDto, false);

const serializedMedia = JSON.stringify(mediaDto);

assert.deepEqual(JSON.parse(serializedMedia), mediaDto);

console.log("MEDIA DTO SERIALIZATION: PASSED");

// EXTERNAL MEDIA

const externalMedia: Media = {
    ...media,
    id: 2,
    name: "Video demostrativo H100",
    storageKey: "https://example.com/video",
    storageType: StorageType.EXTERNAL,
    type: MediaType.VIDEO,
    mimeType: null,
    fileSize: null,
};

assert.equal(externalMedia.storageType, StorageType.EXTERNAL);
assert.equal(externalMedia.type, MediaType.VIDEO);
assert.equal(externalMedia.mimeType, null);
assert.equal(externalMedia.fileSize, null);

const externalMediaDto: MediaDto = {
    id: externalMedia.id,
    name: externalMedia.name,
    storageType: externalMedia.storageType,
    type: externalMedia.type,
    mimeType: externalMedia.mimeType,
    fileSize: serializeFileSize(externalMedia.fileSize),
    isActive: externalMedia.isActive,
    createdAt: externalMedia.createdAt.toISOString(),
    updatedAt: externalMedia.updatedAt.toISOString(),
    version: externalMedia.version,
};

assert.equal(externalMediaDto.fileSize, null);
assert.deepEqual(
    JSON.parse(JSON.stringify(externalMediaDto)),
    externalMediaDto,
);

console.log("EXTERNAL MEDIA MODEL AND DTO: PASSED");

// PRODUCT MEDIA

const productMedia: ProductMedia = {
    productId: product.id,
    mediaId: media.id,
    sortOrder: 1,
    isPrimary: false,
};

assert.equal(productMedia.productId, product.id);
assert.equal(productMedia.mediaId, media.id);
assert.equal(productMedia.sortOrder, 1);
assert.equal(productMedia.isPrimary, false);

assert.equal("id" in productMedia, false);

console.log("PRODUCT MEDIA DOMAIN MODEL: PASSED");

// PRIMARY IMAGE ASSOCIATION

const primaryImage: Media = {
    ...media,
    id: 3,
    name: "Imagen principal H100",
    storageKey: "products/h100/main.webp",
    type: MediaType.IMAGE,
    mimeType: "image/webp",
    fileSize: 350000n,
};

const primaryImageAssociation: ProductMedia = {
    productId: product.id,
    mediaId: primaryImage.id,
    sortOrder: 1,
    isPrimary: true,
};

assert.equal(primaryImage.type, MediaType.IMAGE);
assert.equal(primaryImageAssociation.productId, product.id);
assert.equal(primaryImageAssociation.mediaId, primaryImage.id);
assert.equal(primaryImageAssociation.sortOrder, 1);
assert.equal(primaryImageAssociation.isPrimary, true);

console.log("PRIMARY IMAGE ASSOCIATION MODEL: PASSED");

// PRODUCT COMPATIBILITY

const sparePartCategory: Category = {
    ...category,
    id: 2,
    name: "Cuchillas",
    slug: "cuchillas",
    productType: ProductType.SPARE_PART,
};

const sparePart: Product = {
    ...product,
    id: 2,
    categoryId: sparePartCategory.id,
    name: "Cuchilla H100",
    slug: "cuchilla-h100",
    description: "Cuchilla compatible con H100",
};

const sparePartCompatibility: ProductCompatibility = {
    machineId: product.id,
    componentId: sparePart.id,
};

assert.equal(sparePartCompatibility.machineId, product.id);
assert.equal(sparePartCompatibility.componentId, sparePart.id);

assert.equal(category.productType, ProductType.MACHINE);
assert.equal(sparePartCategory.productType, ProductType.SPARE_PART);
assert.equal(sparePart.categoryId, sparePartCategory.id);

assert.notEqual(
    sparePartCompatibility.machineId,
    sparePartCompatibility.componentId,
);

assert.equal("id" in sparePartCompatibility, false);

console.log("SPARE PART COMPATIBILITY MODEL: PASSED");

// ACCESSORY COMPATIBILITY

const accessoryCategory: Category = {
    ...category,
    id: 3,
    name: "Canastos recolectores",
    slug: "canastos-recolectores",
    productType: ProductType.ACCESSORY,
};

const accessory: Product = {
    ...product,
    id: 3,
    categoryId: accessoryCategory.id,
    name: "Canasto recolector H100",
    slug: "canasto-recolector-h100",
    description: "Canasto recolector compatible con H100",
};

const accessoryCompatibility: ProductCompatibility = {
    machineId: product.id,
    componentId: accessory.id,
};

assert.equal(accessoryCompatibility.machineId, product.id);
assert.equal(accessoryCompatibility.componentId, accessory.id);

assert.equal(accessoryCategory.productType, ProductType.ACCESSORY);
assert.equal(accessory.categoryId, accessoryCategory.id);

assert.notEqual(
    accessoryCompatibility.machineId,
    accessoryCompatibility.componentId,
);

console.log("ACCESSORY COMPATIBILITY MODEL: PASSED");

// USER

const adminUser: User = {
    id: 1,
    name: "Test Administrator",
    email: "admin@example.com",
    role: UserRole.ADMIN,
    isActive: true,
    lastLoginAt: new Date("2026-12-09T08:00:00Z"),
    createdAt: new Date("2026-12-09T00:00:00Z"),
    updatedAt: new Date("2026-12-09T00:00:00Z"),
    version: 1,
};

assert.equal(adminUser.id, 1);
assert.equal(adminUser.name, "Test Administrator");
assert.equal(adminUser.email, "admin@example.com");
assert.equal(adminUser.role, UserRole.ADMIN);
assert.equal(adminUser.isActive, true);
assert.ok(adminUser.lastLoginAt instanceof Date);
assert.ok(adminUser.createdAt instanceof Date);
assert.ok(adminUser.updatedAt instanceof Date);
assert.equal(adminUser.version, 1);

assert.equal("passwordHash" in adminUser, false);
assert.equal("password" in adminUser, false);

console.log("ADMIN USER DOMAIN MODEL: PASSED");

// COLLABORATOR USER

const collaboratorUser: User = {
    ...adminUser,
    id: 2,
    name: "Test Collaborator",
    email: "collaborator@example.com",
    role: UserRole.COLLABORATOR,
    lastLoginAt: null,
};

assert.equal(collaboratorUser.id, 2);
assert.equal(collaboratorUser.role, UserRole.COLLABORATOR);
assert.equal(collaboratorUser.lastLoginAt, null);
assert.equal("passwordHash" in collaboratorUser, false);

console.log("COLLABORATOR USER DOMAIN MODEL: PASSED");

// USER DTO

function serializeNullableDate(value: Date | null): string | null {
    return value === null ? null : value.toISOString();
}

const adminUserDto: UserDto = {
    id: adminUser.id,
    name: adminUser.name,
    email: adminUser.email,
    role: adminUser.role,
    isActive: adminUser.isActive,
    lastLoginAt: serializeNullableDate(adminUser.lastLoginAt),
    createdAt: adminUser.createdAt.toISOString(),
    updatedAt: adminUser.updatedAt.toISOString(),
    version: adminUser.version,
};

assert.equal(adminUserDto.role, UserRole.ADMIN);
assert.equal(adminUserDto.lastLoginAt, "2026-12-09T08:00:00.000Z");
assert.equal(adminUserDto.createdAt, "2026-12-09T00:00:00.000Z");
assert.equal(adminUserDto.updatedAt, "2026-12-09T00:00:00.000Z");
assert.equal("passwordHash" in adminUserDto, false);
assert.equal("password" in adminUserDto, false);

assert.deepEqual(
    JSON.parse(JSON.stringify(adminUserDto)),
    adminUserDto,
);

console.log("USER DTO SERIALIZATION: PASSED");

// USER DTO WITHOUT LAST LOGIN

const collaboratorUserDto: UserDto = {
    id: collaboratorUser.id,
    name: collaboratorUser.name,
    email: collaboratorUser.email,
    role: collaboratorUser.role,
    isActive: collaboratorUser.isActive,
    lastLoginAt: serializeNullableDate(collaboratorUser.lastLoginAt),
    createdAt: collaboratorUser.createdAt.toISOString(),
    updatedAt: collaboratorUser.updatedAt.toISOString(),
    version: collaboratorUser.version,
};

assert.equal(collaboratorUserDto.role, UserRole.COLLABORATOR);
assert.equal(collaboratorUserDto.lastLoginAt, null);
assert.equal("passwordHash" in collaboratorUserDto, false);

assert.deepEqual(
    JSON.parse(JSON.stringify(collaboratorUserDto)),
    collaboratorUserDto,
);

console.log("USER DTO NULL LAST LOGIN: PASSED");

// USER TYPE SECURITY

const userTypeHasPasswordHash:
    "passwordHash" extends keyof User ? true : false = false;

const userDtoTypeHasPasswordHash:
    "passwordHash" extends keyof UserDto ? true : false = false;

assert.equal(userTypeHasPasswordHash, false);
assert.equal(userDtoTypeHasPasswordHash, false);

console.log("USER TYPE SECURITY: PASSED");

// AUDIT SNAPSHOTS

const previousCategoryData: AuditSnapshot = {
    id: category.id,
    name: category.name,
    slug: category.slug,
    productType: category.productType,
    isActive: category.isActive,
    sortOrder: category.sortOrder,
    version: category.version,
};

const newCategoryData: AuditSnapshot = {
    ...previousCategoryData,
    name: "Cortadoras helicoidales profesionales",
    version: category.version + 1,
};

// APPROVED AUDIT LOG

const approvedAuditLog: AuditLog = {
    id: 1,
    userId: adminUser.id,
    reviewerId: adminUser.id,
    entityType: EntityType.CATEGORY,
    entityId: category.id,
    action: AuditAction.UPDATE,
    status: AuditStatus.APPROVED,
    previousData: previousCategoryData,
    newData: newCategoryData,
    comment: null,
    createdAt: new Date("2026-12-09T09:00:00Z"),
    reviewedAt: new Date("2026-12-09T09:00:00Z"),
    baseVersion: category.version,
};

assert.equal(approvedAuditLog.id, 1);
assert.equal(approvedAuditLog.userId, adminUser.id);
assert.equal(approvedAuditLog.reviewerId, adminUser.id);
assert.equal(approvedAuditLog.entityType, EntityType.CATEGORY);
assert.equal(approvedAuditLog.entityId, category.id);
assert.equal(approvedAuditLog.action, AuditAction.UPDATE);
assert.equal(approvedAuditLog.status, AuditStatus.APPROVED);
assert.deepEqual(approvedAuditLog.previousData, previousCategoryData);
assert.deepEqual(approvedAuditLog.newData, newCategoryData);
assert.equal(approvedAuditLog.comment, null);
assert.ok(approvedAuditLog.createdAt instanceof Date);
assert.ok(approvedAuditLog.reviewedAt instanceof Date);
assert.equal(approvedAuditLog.baseVersion, category.version);

console.log("APPROVED AUDIT LOG MODEL: PASSED");

// PENDING AUDIT LOG

const proposedProductData: AuditSnapshot = {
    categoryId: category.id,
    name: "H100 Test",
    slug: "h100-test",
    description: "Producto de prueba",
    isActive: false,
};

const pendingAuditLog: AuditLog = {
    id: 2,
    userId: collaboratorUser.id,
    reviewerId: null,
    entityType: EntityType.PRODUCT,
    entityId: null,
    action: AuditAction.CREATE,
    status: AuditStatus.PENDING,
    previousData: null,
    newData: proposedProductData,
    comment: null,
    createdAt: new Date("2026-12-09T09:10:00Z"),
    reviewedAt: null,
    baseVersion: null,
};

assert.equal(pendingAuditLog.status, AuditStatus.PENDING);
assert.equal(pendingAuditLog.action, AuditAction.CREATE);
assert.equal(pendingAuditLog.userId, collaboratorUser.id);
assert.equal(pendingAuditLog.reviewerId, null);
assert.equal(pendingAuditLog.entityId, null);
assert.equal(pendingAuditLog.previousData, null);
assert.deepEqual(pendingAuditLog.newData, proposedProductData);
assert.equal(pendingAuditLog.reviewedAt, null);
assert.equal(pendingAuditLog.baseVersion, null);

console.log("PENDING AUDIT LOG MODEL: PASSED");

// REJECTED AUDIT LOG

const rejectedAuditLog: AuditLog = {
    ...pendingAuditLog,
    id: 3,
    reviewerId: adminUser.id,
    status: AuditStatus.REJECTED,
    comment: "La descripción técnica requiere revisión.",
    reviewedAt: new Date("2026-12-09T09:20:00Z"),
};

assert.equal(rejectedAuditLog.status, AuditStatus.REJECTED);
assert.equal(rejectedAuditLog.reviewerId, adminUser.id);
assert.equal(rejectedAuditLog.entityId, null);
assert.equal(rejectedAuditLog.baseVersion, null);
assert.ok(rejectedAuditLog.reviewedAt instanceof Date);
assert.ok(rejectedAuditLog.comment);
assert.deepEqual(rejectedAuditLog.newData, proposedProductData);

console.log("REJECTED AUDIT LOG MODEL: PASSED");

// AUDIT LOG DTO

function createAuditLogDto(log: AuditLog): AuditLogDto {
    return {
        id: log.id,
        userId: log.userId,
        reviewerId: log.reviewerId,
        entityType: log.entityType,
        entityId: log.entityId,
        action: log.action,
        status: log.status,
        previousData: log.previousData,
        newData: log.newData,
        comment: log.comment,
        createdAt: log.createdAt.toISOString(),
        reviewedAt: serializeNullableDate(log.reviewedAt),
        baseVersion: log.baseVersion,
    };
}

const approvedAuditLogDto = createAuditLogDto(approvedAuditLog);
const pendingAuditLogDto = createAuditLogDto(pendingAuditLog);
const rejectedAuditLogDto = createAuditLogDto(rejectedAuditLog);

assert.equal(
    approvedAuditLogDto.reviewedAt,
    "2026-12-09T09:00:00.000Z",
);

assert.equal(pendingAuditLogDto.reviewedAt, null);
assert.equal(pendingAuditLogDto.previousData, null);
assert.equal(pendingAuditLogDto.baseVersion, null);

assert.equal(
    rejectedAuditLogDto.reviewedAt,
    "2026-12-09T09:20:00.000Z",
);

for (const dto of [
    approvedAuditLogDto,
    pendingAuditLogDto,
    rejectedAuditLogDto,
]) {
    assert.deepEqual(JSON.parse(JSON.stringify(dto)), dto);
}

console.log("AUDIT LOG DTO SERIALIZATION: PASSED");

// USER AUDIT SNAPSHOT

const userAuditSnapshot: AuditSnapshot = {
    id: adminUser.id,
    name: adminUser.name,
    email: adminUser.email,
    role: adminUser.role,
    isActive: adminUser.isActive,
    version: adminUser.version,
};

assert.equal("password" in userAuditSnapshot, false);
assert.equal("passwordHash" in userAuditSnapshot, false);

assert.deepEqual(
    JSON.parse(JSON.stringify(userAuditSnapshot)),
    userAuditSnapshot,
);

console.log("USER AUDIT SNAPSHOT MODEL: PASSED");

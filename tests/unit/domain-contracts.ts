import assert from "node:assert/strict";

import type {
    CreateCategoryInput,
    UpdateCategoryInput,
    DeactivateCategoryInput,
    CategoryFilters,
    CategoryDto,
} from "../../app/domain/contracts/category";

import {
    ProductType,
    UserRole,
    StorageType,
    MediaType,
    EntityType,
    AuditAction,
    AuditStatus,
} from "../../app/domain/enums";

import type {
    CreateUserInput,
    UpdateUserInput,
    DeactivateUserInput,
    ResetUserPasswordInput,
    UserFilters,
    UserDto,
} from "../../app/domain/contracts/user";

import type {
    CreateProductInput,
    UpdateProductInput,
    DeactivateProductInput,
    ActivateProductInput,
    ProductFilters,
    ProductDto,
} from "../../app/domain/contracts/product";

import type {
    CreateLocalMediaInput,
    CreateExternalMediaInput,
    CreateMediaInput,
    UpdateMediaInput,
    DeactivateMediaInput,
    ActivateMediaInput,
    MediaFilters,
    MediaDto,
} from "../../app/domain/contracts/media";

import type {
    AttachProductMediaInput,
    UpdateProductMediaInput,
    DetachProductMediaInput,
    ProductMediaFilters,
    ProductMediaDto,
} from "../../app/domain/contracts/product-media";

import type {
    AttachProductCompatibilityInput,
    DetachProductCompatibilityInput,
    ProductCompatibilityFilters,
    ProductCompatibilityDto,
} from "../../app/domain/contracts/product-compatibility";

import type {
    ApproveAuditInput,
    RejectAuditInput,
    AuditLogFilters,
    AuditLogDto,
} from "../../app/domain/contracts/audit-log";

// CREATE CATEGORY INPUT

const createInput: CreateCategoryInput = {
    name: "Cortadoras helicoidales",
    slug: "cortadoras-helicoidales",
    productType: ProductType.MACHINE,
    sortOrder: 1,
};

assert.equal(createInput.name, "Cortadoras helicoidales");
assert.equal(createInput.slug, "cortadoras-helicoidales");
assert.equal(createInput.productType, ProductType.MACHINE);
assert.equal(createInput.sortOrder, 1);

assert.equal("id" in createInput, false);
assert.equal("isActive" in createInput, false);
assert.equal("version" in createInput, false);

console.log("CREATE CATEGORY INPUT: PASSED");

// UPDATE CATEGORY INPUT

const updateInput: UpdateCategoryInput = {
    id: 1,
    expectedVersion: 1,
    name: "Cortadoras helicoidales profesionales",
};

assert.equal(updateInput.id, 1);
assert.equal(updateInput.expectedVersion, 1);
assert.equal(
    updateInput.name,
    "Cortadoras helicoidales profesionales",
);

assert.equal("isActive" in updateInput, false);
assert.equal("version" in updateInput, false);

console.log("UPDATE CATEGORY INPUT: PASSED");

// DEACTIVATE CATEGORY INPUT

const deactivateInput: DeactivateCategoryInput = {
    id: 1,
    expectedVersion: 2,
};

assert.equal(deactivateInput.id, 1);
assert.equal(deactivateInput.expectedVersion, 2);

console.log("DEACTIVATE CATEGORY INPUT: PASSED");

// CATEGORY FILTERS

const filters: CategoryFilters = {
    search: "helicoidales",
    productType: ProductType.MACHINE,
    isActive: true,
};

assert.equal(filters.search, "helicoidales");
assert.equal(filters.productType, ProductType.MACHINE);
assert.equal(filters.isActive, true);

const emptyFilters: CategoryFilters = {};

assert.deepEqual(emptyFilters, {});

console.log("CATEGORY FILTERS: PASSED");

// CATEGORY DTO

const categoryDto: CategoryDto = {
    id: 1,
    name: createInput.name,
    slug: createInput.slug,
    productType: createInput.productType,
    isActive: true,
    sortOrder: 1,
    createdAt: "2026-12-09T00:00:00.000Z",
    updatedAt: "2026-12-09T00:00:00.000Z",
    version: 1,
};

assert.equal(categoryDto.id, 1);
assert.equal(categoryDto.version, 1);
assert.equal(categoryDto.isActive, true);

assert.deepEqual(
    JSON.parse(JSON.stringify(categoryDto)),
    categoryDto,
);

console.log("CATEGORY DTO: PASSED");

// CATEGORY CONTRACT TYPE SAFETY

type ManagedField =
    | "id"
    | "isActive"
    | "createdAt"
    | "updatedAt"
    | "version";

type CreateManagedFields =
    Extract<keyof CreateCategoryInput, ManagedField>;

const createHasManagedFields:
    [CreateManagedFields] extends [never] ? false : true = false;

type UpdateManagedFields = Extract<
    keyof UpdateCategoryInput,
    Exclude<ManagedField, "id">
>;

const updateHasManagedFields:
    [UpdateManagedFields] extends [never] ? false : true = false;

assert.equal(createHasManagedFields, false);
assert.equal(updateHasManagedFields, false);

console.log("CATEGORY CONTRACT TYPE SAFETY: PASSED");

// CREATE USER INPUT

const createUserInput: CreateUserInput = {
    name: "Test Administrator",
    email: "admin@example.com",
    password: "Test-Only-Password-2026!",
    role: UserRole.ADMIN,
};

assert.equal(createUserInput.name, "Test Administrator");
assert.equal(createUserInput.email, "admin@example.com");
assert.equal(createUserInput.role, UserRole.ADMIN);
assert.equal(typeof createUserInput.password, "string");

assert.equal("id" in createUserInput, false);
assert.equal("passwordHash" in createUserInput, false);
assert.equal("isActive" in createUserInput, false);
assert.equal("version" in createUserInput, false);

console.log("CREATE USER INPUT: PASSED");

// UPDATE USER INPUT

const updateUserInput: UpdateUserInput = {
    id: 1,
    expectedVersion: 1,
    name: "Updated Administrator",
    email: "updated-admin@example.com",
};

assert.equal(updateUserInput.id, 1);
assert.equal(updateUserInput.expectedVersion, 1);
assert.equal(updateUserInput.name, "Updated Administrator");
assert.equal(updateUserInput.email, "updated-admin@example.com");

assert.equal("password" in updateUserInput, false);
assert.equal("passwordHash" in updateUserInput, false);
assert.equal("isActive" in updateUserInput, false);

console.log("UPDATE USER INPUT: PASSED");

// DEACTIVATE USER INPUT

const deactivateUserInput: DeactivateUserInput = {
    id: 2,
    expectedVersion: 1,
};

assert.equal(deactivateUserInput.id, 2);
assert.equal(deactivateUserInput.expectedVersion, 1);

console.log("DEACTIVATE USER INPUT: PASSED");

// RESET USER PASSWORD INPUT

const resetUserPasswordInput: ResetUserPasswordInput = {
    id: 2,
    expectedVersion: 1,
    newPassword: "Test-Only-New-Password-2026!",
};

assert.equal(resetUserPasswordInput.id, 2);
assert.equal(resetUserPasswordInput.expectedVersion, 1);
assert.equal(typeof resetUserPasswordInput.newPassword, "string");

assert.equal("passwordHash" in resetUserPasswordInput, false);
assert.equal("role" in resetUserPasswordInput, false);
assert.equal("email" in resetUserPasswordInput, false);

console.log("RESET USER PASSWORD INPUT: PASSED");

// USER FILTERS

const userFilters: UserFilters = {
    search: "administrator",
    role: UserRole.ADMIN,
    isActive: true,
};

assert.equal(userFilters.search, "administrator");
assert.equal(userFilters.role, UserRole.ADMIN);
assert.equal(userFilters.isActive, true);

const emptyUserFilters: UserFilters = {};

assert.deepEqual(emptyUserFilters, {});

console.log("USER FILTERS: PASSED");

// USER CONTRACT TYPE SAFETY

type ManagedUserField =
    | "id"
    | "passwordHash"
    | "isActive"
    | "lastLoginAt"
    | "createdAt"
    | "updatedAt"
    | "version";

type CreateUserManagedFields = Extract<
    keyof CreateUserInput,
    ManagedUserField
>;

const createUserHasManagedFields:
    [CreateUserManagedFields] extends [never] ? false : true = false;

type UpdateUserManagedFields = Extract<
    keyof UpdateUserInput,
    Exclude<ManagedUserField, "id"> | "password" | "newPassword"
>;

const updateUserHasManagedFields:
    [UpdateUserManagedFields] extends [never] ? false : true = false;

type UserDtoSensitiveFields = Extract<
    keyof UserDto,
    "password" | "passwordHash" | "newPassword"
>;

const userDtoHasSensitiveFields:
    [UserDtoSensitiveFields] extends [never] ? false : true = false;

type ResetPasswordForbiddenFields = Extract<
    keyof ResetUserPasswordInput,
    | "passwordHash"
    | "role"
    | "email"
    | "name"
    | "isActive"
    | "version"
>;

const resetPasswordHasForbiddenFields:
    [ResetPasswordForbiddenFields] extends [never] ? false : true = false;

assert.equal(createUserHasManagedFields, false);
assert.equal(updateUserHasManagedFields, false);
assert.equal(userDtoHasSensitiveFields, false);
assert.equal(resetPasswordHasForbiddenFields, false);

console.log("USER CONTRACT TYPE SAFETY: PASSED");

// CREATE PRODUCT INPUT

const createProductInput: CreateProductInput = {
    categoryId: 1,
    name: "H100",
    slug: "h100",
    description: "Cortadora helicoidal H100",
};

assert.equal(createProductInput.categoryId, 1);
assert.equal(createProductInput.name, "H100");
assert.equal(createProductInput.slug, "h100");
assert.equal(
    createProductInput.description,
    "Cortadora helicoidal H100",
);

assert.equal("id" in createProductInput, false);
assert.equal("productType" in createProductInput, false);
assert.equal("isActive" in createProductInput, false);
assert.equal("version" in createProductInput, false);

console.log("CREATE PRODUCT INPUT: PASSED");

// UPDATE PRODUCT INPUT

const updateProductInput: UpdateProductInput = {
    id: 1,
    expectedVersion: 1,
    name: "H100 Profesional",
    description: "Descripción técnica actualizada",
};

assert.equal(updateProductInput.id, 1);
assert.equal(updateProductInput.expectedVersion, 1);
assert.equal(updateProductInput.name, "H100 Profesional");
assert.equal(
    updateProductInput.description,
    "Descripción técnica actualizada",
);

assert.equal("productType" in updateProductInput, false);
assert.equal("isActive" in updateProductInput, false);
assert.equal("version" in updateProductInput, false);

console.log("UPDATE PRODUCT INPUT: PASSED");

// DEACTIVATE PRODUCT INPUT

const deactivateProductInput: DeactivateProductInput = {
    id: 1,
    expectedVersion: 2,
};

assert.equal(deactivateProductInput.id, 1);
assert.equal(deactivateProductInput.expectedVersion, 2);

console.log("DEACTIVATE PRODUCT INPUT: PASSED");

// ACTIVATE PRODUCT INPUT

const activateProductInput: ActivateProductInput = {
    id: 1,
    expectedVersion: 3,
};

assert.equal(activateProductInput.id, 1);
assert.equal(activateProductInput.expectedVersion, 3);

console.log("ACTIVATE PRODUCT INPUT: PASSED");

// PRODUCT FILTERS

const productFilters: ProductFilters = {
    search: "H100",
    categoryId: 1,
    productType: ProductType.MACHINE,
    isActive: true,
};

assert.equal(productFilters.search, "H100");
assert.equal(productFilters.categoryId, 1);
assert.equal(productFilters.productType, ProductType.MACHINE);
assert.equal(productFilters.isActive, true);

const emptyProductFilters: ProductFilters = {};

assert.deepEqual(emptyProductFilters, {});

console.log("PRODUCT FILTERS: PASSED");

// PRODUCT DTO

const productDto: ProductDto = {
    id: 1,
    categoryId: createProductInput.categoryId,
    name: createProductInput.name,
    slug: createProductInput.slug,
    description: createProductInput.description,
    isActive: false,
    createdAt: "2026-12-09T00:00:00.000Z",
    updatedAt: "2026-12-09T00:00:00.000Z",
    version: 1,
};

assert.equal(productDto.id, 1);
assert.equal(productDto.categoryId, 1);
assert.equal(productDto.name, "H100");
assert.equal(productDto.isActive, false);
assert.equal(productDto.version, 1);

assert.equal("productType" in productDto, false);

assert.deepEqual(
    JSON.parse(JSON.stringify(productDto)),
    productDto,
);

console.log("PRODUCT DTO: PASSED");

// PRODUCT CONTRACT TYPE SAFETY

type ManagedProductField =
    | "id"
    | "productType"
    | "isActive"
    | "createdAt"
    | "updatedAt"
    | "version"
    | "status"
    | "reviewerId"
    | "reviewedAt"
    | "userId";

type CreateProductManagedFields = Extract<
    keyof CreateProductInput,
    ManagedProductField
>;

const createProductHasManagedFields:
    [CreateProductManagedFields] extends [never]
        ? false
        : true = false;

type UpdateProductManagedFields = Extract<
    keyof UpdateProductInput,
    Exclude<ManagedProductField, "id">
>;

const updateProductHasManagedFields:
    [UpdateProductManagedFields] extends [never]
        ? false
        : true = false;

assert.equal(createProductHasManagedFields, false);
assert.equal(updateProductHasManagedFields, false);

console.log("PRODUCT CONTRACT TYPE SAFETY: PASSED");

// CREATE LOCAL MEDIA INPUT

const createLocalMediaInput: CreateLocalMediaInput = {
    name: "Ficha técnica H100",
    storageType: StorageType.LOCAL,
    type: MediaType.PDF,
};

assert.equal(createLocalMediaInput.name, "Ficha técnica H100");
assert.equal(createLocalMediaInput.storageType, StorageType.LOCAL);
assert.equal(createLocalMediaInput.type, MediaType.PDF);

assert.equal("storageKey" in createLocalMediaInput, false);
assert.equal("mimeType" in createLocalMediaInput, false);
assert.equal("fileSize" in createLocalMediaInput, false);
assert.equal("externalUrl" in createLocalMediaInput, false);

console.log("CREATE LOCAL MEDIA INPUT: PASSED");

// CREATE EXTERNAL MEDIA INPUT

const createExternalMediaInput: CreateExternalMediaInput = {
    name: "Video demostrativo H100",
    storageType: StorageType.EXTERNAL,
    type: MediaType.VIDEO,
    externalUrl: "https://www.youtube.com/watch?v=example",
};

assert.equal(
    createExternalMediaInput.storageType,
    StorageType.EXTERNAL,
);

assert.equal(createExternalMediaInput.type, MediaType.VIDEO);
assert.equal(typeof createExternalMediaInput.externalUrl, "string");

assert.equal("storageKey" in createExternalMediaInput, false);
assert.equal("fileSize" in createExternalMediaInput, false);
assert.equal("mimeType" in createExternalMediaInput, false);

console.log("CREATE EXTERNAL MEDIA INPUT: PASSED");

// MEDIA DISCRIMINATED UNION

function identifyMediaInput(input: CreateMediaInput): string {
    if (input.storageType === StorageType.EXTERNAL) {
        return input.externalUrl;
    }

    return input.name;
}

assert.equal(
    identifyMediaInput(createLocalMediaInput),
    createLocalMediaInput.name,
);

assert.equal(
    identifyMediaInput(createExternalMediaInput),
    createExternalMediaInput.externalUrl,
);

console.log("MEDIA DISCRIMINATED UNION: PASSED");

// UPDATE MEDIA INPUT

const updateMediaInput: UpdateMediaInput = {
    id: 1,
    expectedVersion: 1,
    name: "Ficha técnica H100 actualizada",
};

assert.equal(updateMediaInput.id, 1);
assert.equal(updateMediaInput.expectedVersion, 1);
assert.equal(
    updateMediaInput.name,
    "Ficha técnica H100 actualizada",
);

assert.equal("storageKey" in updateMediaInput, false);
assert.equal("storageType" in updateMediaInput, false);
assert.equal("fileSize" in updateMediaInput, false);
assert.equal("isActive" in updateMediaInput, false);

console.log("UPDATE MEDIA INPUT: PASSED");

// DEACTIVATE MEDIA INPUT

const deactivateMediaInput: DeactivateMediaInput = {
    id: 1,
    expectedVersion: 2,
};

assert.equal(deactivateMediaInput.id, 1);
assert.equal(deactivateMediaInput.expectedVersion, 2);

console.log("DEACTIVATE MEDIA INPUT: PASSED");

// ACTIVATE MEDIA INPUT

const activateMediaInput: ActivateMediaInput = {
    id: 1,
    expectedVersion: 3,
};

assert.equal(activateMediaInput.id, 1);
assert.equal(activateMediaInput.expectedVersion, 3);

console.log("ACTIVATE MEDIA INPUT: PASSED");

// MEDIA FILTERS

const mediaFilters: MediaFilters = {
    search: "H100",
    storageType: StorageType.LOCAL,
    type: MediaType.PDF,
    isActive: true,
};

assert.equal(mediaFilters.search, "H100");
assert.equal(mediaFilters.storageType, StorageType.LOCAL);
assert.equal(mediaFilters.type, MediaType.PDF);
assert.equal(mediaFilters.isActive, true);

const emptyMediaFilters: MediaFilters = {};

assert.deepEqual(emptyMediaFilters, {});

console.log("MEDIA FILTERS: PASSED");

// MEDIA CONTRACT TYPE SAFETY

type ManagedMediaField =
    | "id"
    | "storageKey"
    | "mimeType"
    | "fileSize"
    | "isActive"
    | "createdAt"
    | "updatedAt"
    | "version"
    | "status"
    | "reviewerId"
    | "userId";

type LocalMediaManagedFields = Extract<
    keyof CreateLocalMediaInput,
    ManagedMediaField | "externalUrl"
>;

const localMediaHasManagedFields:
    [LocalMediaManagedFields] extends [never]
        ? false
        : true = false;

type ExternalMediaManagedFields = Extract<
    keyof CreateExternalMediaInput,
    ManagedMediaField
>;

const externalMediaHasManagedFields:
    [ExternalMediaManagedFields] extends [never]
        ? false
        : true = false;

type UpdateMediaManagedFields = Extract<
    keyof UpdateMediaInput,
    Exclude<ManagedMediaField, "id">
    | "storageType"
    | "type"
    | "externalUrl"
>;

const updateMediaHasManagedFields:
    [UpdateMediaManagedFields] extends [never]
        ? false
        : true = false;

const mediaDtoHasStorageKey:
    "storageKey" extends keyof MediaDto ? true : false = false;

type ExternalVideoOnly =
    CreateExternalMediaInput["type"] extends typeof MediaType.VIDEO
        ? true
        : false;

const externalVideoOnly: ExternalVideoOnly = true;

assert.equal(localMediaHasManagedFields, false);
assert.equal(externalMediaHasManagedFields, false);
assert.equal(updateMediaHasManagedFields, false);
assert.equal(mediaDtoHasStorageKey, false);
assert.equal(externalVideoOnly, true);

console.log("MEDIA CONTRACT TYPE SAFETY: PASSED");
// ATTACH PRODUCT MEDIA INPUT

const attachProductMediaInput: AttachProductMediaInput = {
    productId: 1,
    mediaId: 1,
    expectedProductVersion: 1,
    sortOrder: 1,
    isPrimary: false,
};

assert.equal(attachProductMediaInput.productId, 1);
assert.equal(attachProductMediaInput.mediaId, 1);
assert.equal(attachProductMediaInput.expectedProductVersion, 1);
assert.equal(attachProductMediaInput.sortOrder, 1);
assert.equal(attachProductMediaInput.isPrimary, false);

const minimalAttachProductMediaInput: AttachProductMediaInput = {
    productId: 1,
    mediaId: 2,
    expectedProductVersion: 1,
};

assert.equal(minimalAttachProductMediaInput.sortOrder, undefined);
assert.equal(minimalAttachProductMediaInput.isPrimary, undefined);

console.log("ATTACH PRODUCT MEDIA INPUT: PASSED");

// UPDATE PRODUCT MEDIA INPUT

const updateProductMediaInput: UpdateProductMediaInput = {
    productId: 1,
    mediaId: 2,
    expectedProductVersion: 2,
    sortOrder: 1,
    isPrimary: true,
};

assert.equal(updateProductMediaInput.productId, 1);
assert.equal(updateProductMediaInput.mediaId, 2);
assert.equal(updateProductMediaInput.expectedProductVersion, 2);
assert.equal(updateProductMediaInput.sortOrder, 1);
assert.equal(updateProductMediaInput.isPrimary, true);

console.log("UPDATE PRODUCT MEDIA INPUT: PASSED");

// DETACH PRODUCT MEDIA INPUT

const detachProductMediaInput: DetachProductMediaInput = {
    productId: 1,
    mediaId: 2,
    expectedProductVersion: 3,
};

assert.equal(detachProductMediaInput.productId, 1);
assert.equal(detachProductMediaInput.mediaId, 2);
assert.equal(detachProductMediaInput.expectedProductVersion, 3);

assert.equal("sortOrder" in detachProductMediaInput, false);
assert.equal("isPrimary" in detachProductMediaInput, false);

console.log("DETACH PRODUCT MEDIA INPUT: PASSED");

// PRODUCT MEDIA FILTERS

const productMediaFilters: ProductMediaFilters = {
    productId: 1,
    isPrimary: true,
};

assert.equal(productMediaFilters.productId, 1);
assert.equal(productMediaFilters.isPrimary, true);

const mediaAssociationFilters: ProductMediaFilters = {
    mediaId: 2,
};

assert.equal(mediaAssociationFilters.mediaId, 2);

const emptyProductMediaFilters: ProductMediaFilters = {};

assert.deepEqual(emptyProductMediaFilters, {});

console.log("PRODUCT MEDIA FILTERS: PASSED");

// PRODUCT MEDIA DTO

const productMediaDto: ProductMediaDto = {
    productId: 1,
    mediaId: 2,
    sortOrder: 1,
    isPrimary: true,
};

assert.equal(productMediaDto.productId, 1);
assert.equal(productMediaDto.mediaId, 2);
assert.equal(productMediaDto.sortOrder, 1);
assert.equal(productMediaDto.isPrimary, true);

assert.equal("id" in productMediaDto, false);
assert.equal("version" in productMediaDto, false);

assert.deepEqual(
    JSON.parse(JSON.stringify(productMediaDto)),
    productMediaDto,
);

console.log("PRODUCT MEDIA DTO: PASSED");

// PRODUCT MEDIA CONTRACT TYPE SAFETY

type ManagedProductMediaField =
    | "id"
    | "version"
    | "isActive"
    | "createdAt"
    | "updatedAt"
    | "status"
    | "userId"
    | "reviewerId";

type AttachProductMediaManagedFields = Extract<
    keyof AttachProductMediaInput,
    ManagedProductMediaField
>;

const attachProductMediaHasManagedFields:
    [AttachProductMediaManagedFields] extends [never]
        ? false
        : true = false;

type UpdateProductMediaManagedFields = Extract<
    keyof UpdateProductMediaInput,
    ManagedProductMediaField
>;

const updateProductMediaHasManagedFields:
    [UpdateProductMediaManagedFields] extends [never]
        ? false
        : true = false;

type DetachProductMediaManagedFields = Extract<
    keyof DetachProductMediaInput,
    ManagedProductMediaField | "sortOrder" | "isPrimary"
>;

const detachProductMediaHasManagedFields:
    [DetachProductMediaManagedFields] extends [never]
        ? false
        : true = false;

assert.equal(attachProductMediaHasManagedFields, false);
assert.equal(updateProductMediaHasManagedFields, false);
assert.equal(detachProductMediaHasManagedFields, false);

console.log("PRODUCT MEDIA CONTRACT TYPE SAFETY: PASSED");

// ATTACH PRODUCT COMPATIBILITY INPUT

const attachProductCompatibilityInput:
    AttachProductCompatibilityInput = {
        machineId: 1,
        componentId: 2,
        expectedMachineVersion: 3,
        expectedComponentVersion: 5,
    };

assert.equal(attachProductCompatibilityInput.machineId, 1);
assert.equal(attachProductCompatibilityInput.componentId, 2);
assert.equal(
    attachProductCompatibilityInput.expectedMachineVersion,
    3,
);
assert.equal(
    attachProductCompatibilityInput.expectedComponentVersion,
    5,
);

console.log("ATTACH PRODUCT COMPATIBILITY INPUT: PASSED");

// DETACH PRODUCT COMPATIBILITY INPUT

const detachProductCompatibilityInput:
    DetachProductCompatibilityInput = {
        machineId: 1,
        componentId: 2,
        expectedMachineVersion: 4,
        expectedComponentVersion: 6,
    };

assert.equal(detachProductCompatibilityInput.machineId, 1);
assert.equal(detachProductCompatibilityInput.componentId, 2);
assert.equal(
    detachProductCompatibilityInput.expectedMachineVersion,
    4,
);
assert.equal(
    detachProductCompatibilityInput.expectedComponentVersion,
    6,
);

console.log("DETACH PRODUCT COMPATIBILITY INPUT: PASSED");

// PRODUCT COMPATIBILITY FILTERS

const machineCompatibilityFilters:
    ProductCompatibilityFilters = {
        machineId: 1,
    };

const componentCompatibilityFilters:
    ProductCompatibilityFilters = {
        componentId: 2,
    };

const exactCompatibilityFilters:
    ProductCompatibilityFilters = {
        machineId: 1,
        componentId: 2,
    };

const emptyCompatibilityFilters:
    ProductCompatibilityFilters = {};

assert.equal(machineCompatibilityFilters.machineId, 1);
assert.equal(componentCompatibilityFilters.componentId, 2);
assert.equal(exactCompatibilityFilters.machineId, 1);
assert.equal(exactCompatibilityFilters.componentId, 2);
assert.deepEqual(emptyCompatibilityFilters, {});

console.log("PRODUCT COMPATIBILITY FILTERS: PASSED");

// PRODUCT COMPATIBILITY DTO

const productCompatibilityDto: ProductCompatibilityDto = {
    machineId: 1,
    componentId: 2,
};

assert.equal(productCompatibilityDto.machineId, 1);
assert.equal(productCompatibilityDto.componentId, 2);

assert.equal("id" in productCompatibilityDto, false);
assert.equal("version" in productCompatibilityDto, false);
assert.equal("productType" in productCompatibilityDto, false);

assert.deepEqual(
    JSON.parse(JSON.stringify(productCompatibilityDto)),
    productCompatibilityDto,
);

console.log("PRODUCT COMPATIBILITY DTO: PASSED");

// PRODUCT COMPATIBILITY CONTRACT TYPE SAFETY

type ManagedCompatibilityField =
    | "id"
    | "version"
    | "isActive"
    | "productType"
    | "createdAt"
    | "updatedAt"
    | "status"
    | "userId"
    | "reviewerId";

type AttachCompatibilityManagedFields = Extract<
    keyof AttachProductCompatibilityInput,
    ManagedCompatibilityField
>;

const attachCompatibilityHasManagedFields:
    [AttachCompatibilityManagedFields] extends [never]
        ? false
        : true = false;

type DetachCompatibilityManagedFields = Extract<
    keyof DetachProductCompatibilityInput,
    ManagedCompatibilityField
>;

const detachCompatibilityHasManagedFields:
    [DetachCompatibilityManagedFields] extends [never]
        ? false
        : true = false;

type CompatibilityVersionFields =
    | "expectedMachineVersion"
    | "expectedComponentVersion";

const attachRequiresBothVersions:
    AttachProductCompatibilityInput extends
        Record<CompatibilityVersionFields, number>
        ? true
        : false = true;

const detachRequiresBothVersions:
    DetachProductCompatibilityInput extends
        Record<CompatibilityVersionFields, number>
        ? true
        : false = true;

assert.equal(attachCompatibilityHasManagedFields, false);
assert.equal(detachCompatibilityHasManagedFields, false);
assert.equal(attachRequiresBothVersions, true);
assert.equal(detachRequiresBothVersions, true);

console.log("PRODUCT COMPATIBILITY CONTRACT TYPE SAFETY: PASSED");

// APPROVE AUDIT INPUT

const approveAuditInput: ApproveAuditInput = {
    id: 1,
    comment: "Información técnica verificada.",
};

assert.equal(approveAuditInput.id, 1);
assert.equal(
    approveAuditInput.comment,
    "Información técnica verificada.",
);

const minimalApproveAuditInput: ApproveAuditInput = {
    id: 2,
};

assert.equal(minimalApproveAuditInput.comment, undefined);

console.log("APPROVE AUDIT INPUT: PASSED");

// REJECT AUDIT INPUT

const rejectAuditInput: RejectAuditInput = {
    id: 3,
    comment: "La descripción técnica requiere correcciones.",
};

assert.equal(rejectAuditInput.id, 3);
assert.equal(
    rejectAuditInput.comment,
    "La descripción técnica requiere correcciones.",
);

console.log("REJECT AUDIT INPUT: PASSED");

// AUDIT LOG FILTERS

const pendingAuditFilters: AuditLogFilters = {
    status: AuditStatus.PENDING,
};

assert.equal(
    pendingAuditFilters.status,
    AuditStatus.PENDING,
);

const entityAuditFilters: AuditLogFilters = {
    entityType: EntityType.PRODUCT,
    entityId: 1,
    action: AuditAction.UPDATE,
};

assert.equal(entityAuditFilters.entityType, EntityType.PRODUCT);
assert.equal(entityAuditFilters.entityId, 1);
assert.equal(entityAuditFilters.action, AuditAction.UPDATE);

const userAuditFilters: AuditLogFilters = {
    userId: 2,
    reviewerId: 1,
    status: AuditStatus.APPROVED,
};

assert.equal(userAuditFilters.userId, 2);
assert.equal(userAuditFilters.reviewerId, 1);
assert.equal(userAuditFilters.status, AuditStatus.APPROVED);

const dateAuditFilters: AuditLogFilters = {
    createdFrom: "2026-12-01T00:00:00.000Z",
    createdTo: "2026-12-10T00:00:00.000Z",
};

assert.equal(
    dateAuditFilters.createdFrom,
    "2026-12-01T00:00:00.000Z",
);

assert.equal(
    dateAuditFilters.createdTo,
    "2026-12-10T00:00:00.000Z",
);

const emptyAuditFilters: AuditLogFilters = {};

assert.deepEqual(emptyAuditFilters, {});

console.log("AUDIT LOG FILTERS: PASSED");

// AUDIT LOG DTO CONTRACT

const auditLogContractDto: AuditLogDto = {
    id: 1,
    userId: 2,
    reviewerId: 1,
    entityType: EntityType.PRODUCT,
    entityId: 1,
    action: AuditAction.UPDATE,
    status: AuditStatus.APPROVED,
    previousData: {
        name: "H100",
        version: 1,
    },
    newData: {
        name: "H100 Profesional",
        version: 2,
    },
    comment: "Información técnica verificada.",
    createdAt: "2026-12-09T09:00:00.000Z",
    reviewedAt: "2026-12-09T09:30:00.000Z",
    baseVersion: 1,
};

assert.equal(
    auditLogContractDto.status,
    AuditStatus.APPROVED,
);

assert.equal(auditLogContractDto.baseVersion, 1);
assert.equal(auditLogContractDto.reviewerId, 1);

assert.deepEqual(
    JSON.parse(JSON.stringify(auditLogContractDto)),
    auditLogContractDto,
);

console.log("AUDIT LOG DTO CONTRACT: PASSED");

// AUDIT CONTRACT TYPE SAFETY

type ManagedAuditField =
    | "userId"
    | "reviewerId"
    | "entityType"
    | "entityId"
    | "action"
    | "status"
    | "previousData"
    | "newData"
    | "createdAt"
    | "reviewedAt"
    | "baseVersion";

type ApproveAuditManagedFields = Extract<
    keyof ApproveAuditInput,
    ManagedAuditField
>;

const approveAuditHasManagedFields:
    [ApproveAuditManagedFields] extends [never]
        ? false
        : true = false;

type RejectAuditManagedFields = Extract<
    keyof RejectAuditInput,
    ManagedAuditField
>;

const rejectAuditHasManagedFields:
    [RejectAuditManagedFields] extends [never]
        ? false
        : true = false;

const rejectRequiresComment:
    RejectAuditInput extends Record<"comment", string>
        ? true
        : false = true;

const approveAllowsMissingComment:
    { id: number } extends ApproveAuditInput
        ? true
        : false = true;

assert.equal(approveAuditHasManagedFields, false);
assert.equal(rejectAuditHasManagedFields, false);
assert.equal(rejectRequiresComment, true);
assert.equal(approveAllowsMissingComment, true);

console.log("AUDIT CONTRACT TYPE SAFETY: PASSED");


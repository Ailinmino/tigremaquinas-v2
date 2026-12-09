import type { Category } from "../entities/category";
import type { ProductType } from "../enums";

export interface CreateCategoryInput {
    name: string;
    slug: string;
    productType: ProductType;
    sortOrder?: number;
}

export interface UpdateCategoryInput {
    id: number;
    expectedVersion: number;
    name?: string;
    slug?: string;
    productType?: ProductType;
    sortOrder?: number;
}

export interface DeactivateCategoryInput {
    id: number;
    expectedVersion: number;
}

export interface CategoryFilters {
    search?: string;
    productType?: ProductType;
    isActive?: boolean;
}

export type CategoryDto = Pick<
    Category,
    | "id"
    | "name"
    | "slug"
    | "productType"
    | "isActive"
    | "sortOrder"
    | "version"
> & {
    createdAt: string;
    updatedAt: string;
};

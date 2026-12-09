import type { Product } from "../entities/product";
import type { ProductType } from "../enums";

export interface CreateProductInput {
    categoryId: number;
    name: string;
    slug: string;
    description: string;
}

export interface UpdateProductInput {
    id: number;
    expectedVersion: number;
    categoryId?: number;
    name?: string;
    slug?: string;
    description?: string;
}

export interface DeactivateProductInput {
    id: number;
    expectedVersion: number;
}

export interface ActivateProductInput {
    id: number;
    expectedVersion: number;
}

export interface ProductFilters {
    search?: string;
    categoryId?: number;
    productType?: ProductType;
    isActive?: boolean;
}

export type ProductDto = Pick<
    Product,
    | "id"
    | "categoryId"
    | "name"
    | "slug"
    | "description"
    | "isActive"
    | "version"
> & {
    createdAt: string;
    updatedAt: string;
};

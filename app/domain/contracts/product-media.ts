import type { ProductMedia } from "../entities/product-media";

export interface AttachProductMediaInput {
    productId: number;
    mediaId: number;
    expectedProductVersion: number;
    sortOrder?: number;
    isPrimary?: boolean;
}

export interface UpdateProductMediaInput {
    productId: number;
    mediaId: number;
    expectedProductVersion: number;
    sortOrder?: number;
    isPrimary?: boolean;
}

export interface DetachProductMediaInput {
    productId: number;
    mediaId: number;
    expectedProductVersion: number;
}

export interface ProductMediaFilters {
    productId?: number;
    mediaId?: number;
    isPrimary?: boolean;
}

export type ProductMediaDto = Pick<
    ProductMedia,
    | "productId"
    | "mediaId"
    | "sortOrder"
    | "isPrimary"
>;

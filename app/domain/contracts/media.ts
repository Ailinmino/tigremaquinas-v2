import type { Media } from "../entities/media";
import type { StorageType, MediaType } from "../enums";

export interface CreateLocalMediaInput {
    name: string;
    storageType: typeof StorageType.LOCAL;
    type: MediaType;
}

export interface CreateExternalMediaInput {
    name: string;
    storageType: typeof StorageType.EXTERNAL;
    type: typeof MediaType.VIDEO;
    externalUrl: string;
}

export type CreateMediaInput =
    | CreateLocalMediaInput
    | CreateExternalMediaInput;

export interface UpdateMediaInput {
    id: number;
    expectedVersion: number;
    name?: string;
}

export interface DeactivateMediaInput {
    id: number;
    expectedVersion: number;
}

export interface ActivateMediaInput {
    id: number;
    expectedVersion: number;
}

export interface MediaFilters {
    search?: string;
    storageType?: StorageType;
    type?: MediaType;
    isActive?: boolean;
}

export type MediaDto = Pick<
    Media,
    | "id"
    | "name"
    | "storageType"
    | "type"
    | "mimeType"
    | "isActive"
    | "version"
> & {
    fileSize: string | null;
    createdAt: string;
    updatedAt: string;
};

import type { ProductCompatibility } from "../entities/product-compatibility";

export interface AttachProductCompatibilityInput {
    machineId: number;
    componentId: number;
    expectedMachineVersion: number;
    expectedComponentVersion: number;
}

export interface DetachProductCompatibilityInput {
    machineId: number;
    componentId: number;
    expectedMachineVersion: number;
    expectedComponentVersion: number;
}

export interface ProductCompatibilityFilters {
    machineId?: number;
    componentId?: number;
}

export type ProductCompatibilityDto = Pick<
    ProductCompatibility,
    | "machineId"
    | "componentId"
>;

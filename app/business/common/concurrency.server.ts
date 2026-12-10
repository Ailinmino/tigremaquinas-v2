import {
    ValidationError,
    ConcurrencyError,
    BusinessRuleError,
} from "../../domain/errors/business-error";

const MIN_VERSION = 1;
const MAX_VERSION = 4294967295;

export function validateExpectedVersion(
    value: unknown,
    field: string = "expectedVersion",
): number {
    if (
        typeof value !== "number"
        || !Number.isSafeInteger(value)
        || value < MIN_VERSION
        || value > MAX_VERSION
    ) {
        throw new ValidationError(
            "La versión indicada no es válida.",
            [
                {
                    field,
                    message:
                        "La versión debe ser un número entero positivo válido.",
                },
            ],
        );
    }

    return value;
}

export function assertExpectedVersion(
    currentVersion: number,
    expectedVersion: number,
): void {
    validateExpectedVersion(expectedVersion);

    if (currentVersion !== expectedVersion) {
        throw new ConcurrencyError();
    }
}

export function assertVersionCanIncrement(
    currentVersion: number,
): void {
    if (
        !Number.isSafeInteger(currentVersion)
        || currentVersion < MIN_VERSION
        || currentVersion >= MAX_VERSION
    ) {
        throw new BusinessRuleError(
            "No es posible incrementar la versión del registro.",
        );
    }
}

export function assertConditionalUpdate(
    affectedRows: number,
): void {
    if (affectedRows === 0) {
        throw new ConcurrencyError();
    }

    if (affectedRows !== 1) {
        throw new BusinessRuleError(
            "La operación produjo un resultado inesperado.",
        );
    }
}

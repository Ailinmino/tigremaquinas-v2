export const BusinessErrorCode = {
    VALIDATION_ERROR: "VALIDATION_ERROR",
    NOT_FOUND: "NOT_FOUND",
    CONFLICT: "CONFLICT",
    UNAUTHORIZED: "UNAUTHORIZED",
    FORBIDDEN: "FORBIDDEN",
    CONCURRENCY_CONFLICT: "CONCURRENCY_CONFLICT",
    BUSINESS_RULE_VIOLATION: "BUSINESS_RULE_VIOLATION",
} as const;

export type BusinessErrorCode =
    typeof BusinessErrorCode[keyof typeof BusinessErrorCode];

export interface ValidationIssue {
    field: string;
    message: string;
}

export abstract class BusinessError extends Error {
    public readonly code: BusinessErrorCode;

    protected constructor(
        code: BusinessErrorCode,
        message: string,
    ) {
        super(message);

        this.name = new.target.name;
        this.code = code;
    }
}

export class ValidationError extends BusinessError {
    public readonly issues: readonly ValidationIssue[];

    public constructor(
        message: string = "Los datos ingresados no son válidos.",
        issues: readonly ValidationIssue[] = [],
    ) {
        super(BusinessErrorCode.VALIDATION_ERROR, message);

        this.issues = issues.map((issue) => ({
            field: issue.field,
            message: issue.message,
        }));
    }
}

export class NotFoundError extends BusinessError {
    public constructor(
        message: string = "No se encontró el registro solicitado.",
    ) {
        super(BusinessErrorCode.NOT_FOUND, message);
    }
}

export class ConflictError extends BusinessError {
    public constructor(
        message: string = "La operación genera un conflicto.",
    ) {
        super(BusinessErrorCode.CONFLICT, message);
    }
}

export class UnauthorizedError extends BusinessError {
    public constructor(
        message: string = "Debe iniciar sesión para continuar.",
    ) {
        super(BusinessErrorCode.UNAUTHORIZED, message);
    }
}

export class ForbiddenError extends BusinessError {
    public constructor(
        message: string = "No posee permisos para realizar esta operación.",
    ) {
        super(BusinessErrorCode.FORBIDDEN, message);
    }
}

export class ConcurrencyError extends BusinessError {
    public constructor(
        message: string = "El registro fue modificado. Actualice los datos e inténtelo nuevamente.",
    ) {
        super(BusinessErrorCode.CONCURRENCY_CONFLICT, message);
    }
}

export class BusinessRuleError extends BusinessError {
    public constructor(
        message: string = "La operación incumple una regla de negocio.",
    ) {
        super(BusinessErrorCode.BUSINESS_RULE_VIOLATION, message);
    }
}

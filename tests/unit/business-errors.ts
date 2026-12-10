import assert from "node:assert/strict";

import {
    BusinessError,
    BusinessErrorCode,
    ValidationError,
    NotFoundError,
    ConflictError,
    UnauthorizedError,
    ForbiddenError,
    ConcurrencyError,
    BusinessRuleError,
} from "../../app/domain/errors/business-error";

// VALIDATION ERROR

const validationError = new ValidationError(
    "Revise los datos ingresados.",
    [
        {
            field: "name",
            message: "El nombre es obligatorio.",
        },
        {
            field: "slug",
            message: "El identificador no es válido.",
        },
    ],
);

assert.ok(validationError instanceof Error);
assert.ok(validationError instanceof BusinessError);
assert.ok(validationError instanceof ValidationError);

assert.equal(validationError.name, "ValidationError");
assert.equal(
    validationError.code,
    BusinessErrorCode.VALIDATION_ERROR,
);
assert.equal(
    validationError.message,
    "Revise los datos ingresados.",
);
assert.equal(validationError.issues.length, 2);
assert.equal(validationError.issues[0]?.field, "name");
assert.equal(validationError.issues[1]?.field, "slug");

console.log("VALIDATION ERROR: PASSED");

// ERROR TYPES

const errorCases = [
    {
        error: new NotFoundError(),
        name: "NotFoundError",
        code: BusinessErrorCode.NOT_FOUND,
    },
    {
        error: new ConflictError(),
        name: "ConflictError",
        code: BusinessErrorCode.CONFLICT,
    },
    {
        error: new UnauthorizedError(),
        name: "UnauthorizedError",
        code: BusinessErrorCode.UNAUTHORIZED,
    },
    {
        error: new ForbiddenError(),
        name: "ForbiddenError",
        code: BusinessErrorCode.FORBIDDEN,
    },
    {
        error: new ConcurrencyError(),
        name: "ConcurrencyError",
        code: BusinessErrorCode.CONCURRENCY_CONFLICT,
    },
    {
        error: new BusinessRuleError(),
        name: "BusinessRuleError",
        code: BusinessErrorCode.BUSINESS_RULE_VIOLATION,
    },
];

for (const testCase of errorCases) {
    assert.ok(testCase.error instanceof Error);
    assert.ok(testCase.error instanceof BusinessError);

    assert.equal(testCase.error.name, testCase.name);
    assert.equal(testCase.error.code, testCase.code);
    assert.ok(testCase.error.message.length > 0);

    assert.throws(
        () => {
            throw testCase.error;
        },
        (error: unknown) => {
            return (
                error instanceof BusinessError
                && error.code === testCase.code
                && error.name === testCase.name
            );
        },
    );

    console.log(`${testCase.code}: PASSED`);
}

// CUSTOM ERROR MESSAGE

const customError = new ConflictError(
    "Ya existe una categoría con ese nombre.",
);

assert.equal(
    customError.message,
    "Ya existe una categoría con ese nombre.",
);

assert.ok(customError instanceof ConflictError);

console.log("CUSTOM ERROR MESSAGE: PASSED");

// VALIDATION ISSUE COPY

const originalIssues = [
    {
        field: "email",
        message: "El email no es válido.",
    },
];

const copiedValidationError = new ValidationError(
    "Datos inválidos.",
    originalIssues,
);

const originalIssue = originalIssues[0];

assert.ok(originalIssue);

originalIssue.message = "Mensaje modificado.";

originalIssues.push({
    field: "name",
    message: "Nuevo error.",
});

assert.equal(copiedValidationError.issues.length, 1);

assert.equal(
    copiedValidationError.issues[0]?.message,
    "El email no es válido.",
);

console.log("VALIDATION ISSUE COPY: PASSED");

// DEFAULT VALIDATION ERROR

const defaultValidationError = new ValidationError();

assert.equal(
    defaultValidationError.code,
    BusinessErrorCode.VALIDATION_ERROR,
);

assert.equal(defaultValidationError.issues.length, 0);
assert.ok(defaultValidationError.message.length > 0);

console.log("DEFAULT VALIDATION ERROR: PASSED");

// BUSINESS ERROR IDENTIFICATION

const errors: unknown[] = [
    new ValidationError(),
    new NotFoundError(),
    new Error("Unexpected error"),
    "Unexpected value",
    null,
];

const businessErrors = errors.filter(
    (error): error is BusinessError =>
        error instanceof BusinessError,
);

assert.equal(businessErrors.length, 2);

assert.ok(
    businessErrors.every(
        (error) => error instanceof BusinessError,
    ),
);

console.log("BUSINESS ERROR IDENTIFICATION: PASSED");

// UNIQUE ERROR CODES

const codes = Object.values(BusinessErrorCode);

assert.equal(codes.length, 7);
assert.equal(new Set(codes).size, 7);

console.log("UNIQUE BUSINESS ERROR CODES: PASSED");

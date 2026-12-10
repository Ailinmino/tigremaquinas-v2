import assert from "node:assert/strict";
import { z } from "zod";

import { validateInput } from "../../app/business/common/validation.server";

import {
    BusinessError,
    BusinessErrorCode,
    ValidationError,
} from "../../app/domain/errors/business-error";

// TEST SCHEMA

const testSchema = z.strictObject({
    name: z
        .string({
            error: "El nombre debe ser un texto.",
        })
        .trim()
        .min(1, "El nombre es obligatorio.")
        .max(100, "El nombre no puede superar los 100 caracteres."),

    sortOrder: z
        .number({
            error: "El orden debe ser un número.",
        })
        .int("El orden debe ser un número entero.")
        .min(1, "El orden debe ser mayor o igual a 1.")
        .default(1),
});

// VALID INPUT

const validInput = validateInput(testSchema, {
    name: "Cortadoras helicoidales",
    sortOrder: 2,
});

assert.deepEqual(validInput, {
    name: "Cortadoras helicoidales",
    sortOrder: 2,
});

console.log("VALID INPUT: PASSED");

// INPUT NORMALIZATION

const normalizedInput = validateInput(testSchema, {
    name: "  Cortadoras helicoidales  ",
    sortOrder: 1,
});

assert.equal(
    normalizedInput.name,
    "Cortadoras helicoidales",
);

console.log("INPUT NORMALIZATION: PASSED");

// DEFAULT VALUE

const defaultInput = validateInput(testSchema, {
    name: "Accesorios",
});

assert.equal(defaultInput.sortOrder, 1);

console.log("DEFAULT VALUE: PASSED");

// REQUIRED FIELD

assert.throws(
    () => validateInput(testSchema, {
        name: "   ",
    }),
    (error: unknown) => {
        assert.ok(error instanceof ValidationError);
        assert.ok(error instanceof BusinessError);

        assert.equal(
            error.code,
            BusinessErrorCode.VALIDATION_ERROR,
        );

        assert.ok(
            error.issues.some(
                (issue) =>
                    issue.field === "name"
                    && issue.message === "El nombre es obligatorio.",
            ),
        );

        return true;
    },
);

console.log("REQUIRED FIELD: PASSED");

// INVALID FIELD TYPE

assert.throws(
    () => validateInput(testSchema, {
        name: 123,
        sortOrder: "1",
    }),
    (error: unknown) => {
        assert.ok(error instanceof ValidationError);

        const fields = error.issues.map(
            (issue) => issue.field,
        );

        assert.ok(fields.includes("name"));
        assert.ok(fields.includes("sortOrder"));

        return true;
    },
);

console.log("INVALID FIELD TYPE: PASSED");

// MAXIMUM LENGTH

assert.throws(
    () => validateInput(testSchema, {
        name: "A".repeat(101),
    }),
    ValidationError,
);

console.log("MAXIMUM LENGTH: PASSED");

// INTEGER VALIDATION

assert.throws(
    () => validateInput(testSchema, {
        name: "Accesorios",
        sortOrder: 1.5,
    }),
    ValidationError,
);

console.log("INTEGER VALIDATION: PASSED");

// MINIMUM VALUE

assert.throws(
    () => validateInput(testSchema, {
        name: "Accesorios",
        sortOrder: 0,
    }),
    ValidationError,
);

console.log("MINIMUM VALUE: PASSED");

// MULTIPLE VALIDATION ISSUES

assert.throws(
    () => validateInput(testSchema, {
        name: "",
        sortOrder: -1,
    }),
    (error: unknown) => {
        assert.ok(error instanceof ValidationError);
        assert.equal(error.issues.length, 2);

        const fields = error.issues.map(
            (issue) => issue.field,
        );

        assert.ok(fields.includes("name"));
        assert.ok(fields.includes("sortOrder"));

        return true;
    },
);

console.log("MULTIPLE VALIDATION ISSUES: PASSED");

// UNKNOWN FIELD REJECTION

assert.throws(
    () => validateInput(testSchema, {
        name: "Accesorios",
        sortOrder: 1,
        isActive: true,
    }),
    (error: unknown) => {
        assert.ok(error instanceof ValidationError);

        assert.ok(
            error.issues.some(
                (issue) => issue.field === "_root",
            ),
        );

        return true;
    },
);

console.log("UNKNOWN FIELD REJECTION: PASSED");

// INVALID ROOT INPUT

for (const input of [null, undefined, [], "invalid", 123]) {
    assert.throws(
        () => validateInput(testSchema, input),
        (error: unknown) => {
            assert.ok(error instanceof ValidationError);

            assert.ok(
                error.issues.some(
                    (issue) => issue.field === "_root",
                ),
            );

            return true;
        },
    );
}

console.log("INVALID ROOT INPUT: PASSED");

// NESTED VALIDATION PATH

const nestedSchema = z.strictObject({
    category: z.strictObject({
        name: z.string().min(1),
    }),
});

assert.throws(
    () => validateInput(nestedSchema, {
        category: {
            name: "",
        },
    }),
    (error: unknown) => {
        assert.ok(error instanceof ValidationError);

        assert.ok(
            error.issues.some(
                (issue) => issue.field === "category.name",
            ),
        );

        return true;
    },
);

console.log("NESTED VALIDATION PATH: PASSED");

// ARRAY VALIDATION PATH

const arraySchema = z.strictObject({
    products: z.array(
        z.strictObject({
            name: z.string().min(1),
        }),
    ),
});

assert.throws(
    () => validateInput(arraySchema, {
        products: [
            {
                name: "",
            },
        ],
    }),
    (error: unknown) => {
        assert.ok(error instanceof ValidationError);

        assert.ok(
            error.issues.some(
                (issue) => issue.field === "products.0.name",
            ),
        );

        return true;
    },
);

console.log("ARRAY VALIDATION PATH: PASSED");

// OUTPUT TYPE INFERENCE

const transformSchema = z
    .string()
    .transform((value) => value.length);

const transformedValue = validateInput(
    transformSchema,
    "H100",
);

const numericResult: number = transformedValue;

assert.equal(numericResult, 4);
assert.equal(typeof numericResult, "number");

console.log("OUTPUT TYPE INFERENCE: PASSED");

// SENSITIVE INPUT PROTECTION

const sensitiveSchema = z.strictObject({
    password: z
        .string()
        .min(12, "La contraseña no cumple los requisitos."),
});

const sensitiveInput = "secret123";

assert.throws(
    () => validateInput(sensitiveSchema, {
        password: sensitiveInput,
    }),
    (error: unknown) => {
        assert.ok(error instanceof ValidationError);

        assert.equal(
            error.message.includes(sensitiveInput),
            false,
        );

        assert.equal(
            JSON.stringify(error.issues).includes(sensitiveInput),
            false,
        );

        return true;
    },
);

console.log("SENSITIVE INPUT PROTECTION: PASSED");

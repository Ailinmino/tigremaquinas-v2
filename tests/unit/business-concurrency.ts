import assert from "node:assert/strict";

import {
    validateExpectedVersion,
    assertExpectedVersion,
    assertVersionCanIncrement,
    assertConditionalUpdate,
} from "../../app/business/common/concurrency.server";

import {
    ValidationError,
    ConcurrencyError,
    BusinessRuleError,
    BusinessErrorCode,
} from "../../app/domain/errors/business-error";

// VALID EXPECTED VERSION

for (const version of [1, 2, 100, 4294967295]) {
    assert.equal(
        validateExpectedVersion(version),
        version,
    );
}

console.log("VALID EXPECTED VERSION: PASSED");

// INVALID EXPECTED VERSION

for (const version of [
    0,
    -1,
    1.5,
    NaN,
    Infinity,
    4294967296,
    "1",
    null,
    undefined,
    true,
    {},
    [],
]) {
    assert.throws(
        () => validateExpectedVersion(version),
        ValidationError,
    );
}

console.log("INVALID EXPECTED VERSION: PASSED");

// CUSTOM VERSION FIELD

assert.throws(
    () => validateExpectedVersion(
        0,
        "expectedMachineVersion",
    ),
    (error: unknown) => {
        assert.ok(error instanceof ValidationError);

        assert.equal(
            error.issues[0]?.field,
            "expectedMachineVersion",
        );

        return true;
    },
);

console.log("CUSTOM VERSION FIELD: PASSED");

// MATCHING VERSION

assert.doesNotThrow(
    () => assertExpectedVersion(3, 3),
);

console.log("MATCHING VERSION: PASSED");

// STALE VERSION

assert.throws(
    () => assertExpectedVersion(4, 3),
    (error: unknown) => {
        assert.ok(error instanceof ConcurrencyError);

        assert.equal(
            error.code,
            BusinessErrorCode.CONCURRENCY_CONFLICT,
        );

        return true;
    },
);

console.log("STALE VERSION: PASSED");

// FUTURE VERSION

assert.throws(
    () => assertExpectedVersion(3, 4),
    ConcurrencyError,
);

console.log("FUTURE VERSION: PASSED");

// INVALID VERSION COMPARISON

assert.throws(
    () => assertExpectedVersion(3, 0),
    ValidationError,
);

console.log("INVALID VERSION COMPARISON: PASSED");

// VALID VERSION INCREMENT

for (const version of [1, 3, 4294967294]) {
    assert.doesNotThrow(
        () => assertVersionCanIncrement(version),
    );
}

console.log("VALID VERSION INCREMENT: PASSED");

// VERSION OVERFLOW PROTECTION

for (const version of [
    4294967295,
    4294967296,
    0,
    -1,
    1.5,
    NaN,
    Infinity,
]) {
    assert.throws(
        () => assertVersionCanIncrement(version),
        BusinessRuleError,
    );
}

console.log("VERSION OVERFLOW PROTECTION: PASSED");

// SUCCESSFUL CONDITIONAL UPDATE

assert.doesNotThrow(
    () => assertConditionalUpdate(1),
);

console.log("SUCCESSFUL CONDITIONAL UPDATE: PASSED");

// CONDITIONAL UPDATE CONFLICT

assert.throws(
    () => assertConditionalUpdate(0),
    ConcurrencyError,
);

console.log("CONDITIONAL UPDATE CONFLICT: PASSED");

// UNEXPECTED AFFECTED ROWS

for (const affectedRows of [
    2,
    10,
    -1,
    1.5,
    NaN,
    Infinity,
]) {
    assert.throws(
        () => assertConditionalUpdate(affectedRows),
        BusinessRuleError,
    );
}

console.log("UNEXPECTED AFFECTED ROWS: PASSED");

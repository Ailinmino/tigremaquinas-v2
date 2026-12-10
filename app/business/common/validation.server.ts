import type { z } from "zod";

import {
    ValidationError,
    type ValidationIssue,
} from "../../domain/errors/business-error";

export function validateInput<TSchema extends z.ZodType>(
    schema: TSchema,
    input: unknown,
): z.output<TSchema> {
    const result = schema.safeParse(input);

    if (!result.success) {
        const issues: ValidationIssue[] =
            result.error.issues.map((issue) => ({
                field:
                    issue.path.length > 0
                        ? issue.path.map(String).join(".")
                        : "_root",
                message: issue.message,
            }));

        throw new ValidationError(
            "Revise los datos ingresados.",
            issues,
        );
    }

    return result.data;
}

import type { FieldErrors, Operation } from "../types/calculator";

export type ValidationResult =
  | { valid: true; operands: number[]; errors: FieldErrors }
  | { valid: false; operands: []; errors: FieldErrors };

export function validateOperands(
  operation: Operation,
  firstOperand: string,
  secondOperand: string,
): ValidationResult {
  const errors: FieldErrors = {};
  const first = parseFiniteNumber(firstOperand, "First number", "firstOperand", errors);

  if (operation === "square-root") {
    if (first !== undefined && first < 0) {
      errors.firstOperand = "Square root requires zero or a positive number.";
    }

    return Object.keys(errors).length === 0
      ? { valid: true, operands: [first as number], errors }
      : { valid: false, operands: [], errors };
  }

  const second = parseFiniteNumber(secondOperand, "Second number", "secondOperand", errors);

  if (operation === "divide" && second === 0) {
    errors.secondOperand = "The divisor cannot be zero.";
  }

  return Object.keys(errors).length === 0
    ? { valid: true, operands: [first as number, second as number], errors }
    : { valid: false, operands: [], errors };
}

function parseFiniteNumber(
  value: string,
  label: string,
  field: keyof FieldErrors,
  errors: FieldErrors,
): number | undefined {
  if (value.trim() === "") {
    errors[field] = `${label} is required.`;
    return undefined;
  }

  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    errors[field] = `${label} must be a finite number.`;
    return undefined;
  }

  return parsed;
}


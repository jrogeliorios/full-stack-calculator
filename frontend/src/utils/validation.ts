import type { FieldErrors, Operation } from "../types/calculator";

export type ValidationResult =
  | { valid: true; operands: number[]; errors: FieldErrors }
  | { valid: false; operands: []; errors: FieldErrors };

/**
 * Converts form text into the operand array expected by the API. This provides
 * immediate field feedback; the backend repeats validation as the source of
 * truth.
 */
export function validateOperands(
  operation: Operation,
  firstOperand: string,
  secondOperand: string,
): ValidationResult {
  const errors: FieldErrors = {};
  const firstLabel = operation === "percentage" ? "Base value" : "First number";
  const secondLabel = operation === "percentage" ? "Percentage" : "Second number";
  const first = parseFiniteNumber(firstOperand, firstLabel, "firstOperand", errors);

  if (operation === "square-root") {
    if (first !== undefined && first < 0) {
      errors.firstOperand = "Square root requires zero or a positive number.";
    }

    return Object.keys(errors).length === 0
      ? { valid: true, operands: [first as number], errors }
      : { valid: false, operands: [], errors };
  }

  const second = parseFiniteNumber(secondOperand, secondLabel, "secondOperand", errors);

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

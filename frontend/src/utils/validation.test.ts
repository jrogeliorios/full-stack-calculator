import { describe, expect, it } from "vitest";
import { validateOperands } from "./validation";

describe("validateOperands", () => {
  it("parses two finite operands", () => {
    expect(validateOperands("multiply", " -4 ", "2.5")).toEqual({
      valid: true,
      operands: [-4, 2.5],
      errors: {},
    });
  });

  it("requires both operands for a binary operation", () => {
    const result = validateOperands("add", "", "");
    expect(result.valid).toBe(false);
    expect(result.errors).toEqual({
      firstOperand: "First number is required.",
      secondOperand: "Second number is required.",
    });
  });

  it("uses percentage-specific field names in validation messages", () => {
    const result = validateOperands("percentage", "", "");
    expect(result.valid).toBe(false);
    expect(result.errors).toEqual({
      firstOperand: "Base value is required.",
      secondOperand: "Percentage is required.",
    });
  });

  it("rejects non-finite values", () => {
    const result = validateOperands("add", "Infinity", "not-a-number");
    expect(result.valid).toBe(false);
    expect(result.errors.firstOperand).toContain("finite number");
    expect(result.errors.secondOperand).toContain("finite number");
  });

  it("rejects division by zero", () => {
    const result = validateOperands("divide", "10", "-0");
    expect(result.valid).toBe(false);
    expect(result.errors.secondOperand).toBe("The divisor cannot be zero.");
  });

  it("accepts one operand for square root", () => {
    expect(validateOperands("square-root", "81", "ignored")).toEqual({
      valid: true,
      operands: [81],
      errors: {},
    });
  });

  it("rejects a negative square root", () => {
    const result = validateOperands("square-root", "-1", "");
    expect(result.valid).toBe(false);
    expect(result.errors.firstOperand).toContain("zero or a positive number");
  });
});

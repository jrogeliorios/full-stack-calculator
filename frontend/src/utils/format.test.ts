import { describe, expect, it } from "vitest";
import { formatExpression, formatNumber } from "./format";

describe("formatNumber", () => {
  it("formats ordinary and scientific values", () => {
    expect(formatNumber(1234.5)).toBe("1,234.5");
    expect(formatNumber(1e15)).toContain("e+");
    expect(formatNumber(0)).toBe("0");
  });
});

describe("formatExpression", () => {
  it.each([
    ["add", "10 + 5"],
    ["subtract", "10 − 5"],
    ["multiply", "10 × 5"],
    ["divide", "10 ÷ 5"],
    ["power", "10 ^ 5"],
    ["square-root", "√10"],
    ["percentage", "5% of 10"],
  ] as const)("formats %s", (operation, expected) => {
    expect(formatExpression(operation, "10", "5")).toBe(expected);
  });

  it("uses placeholders for empty operands", () => {
    expect(formatExpression("add", "", "")).toBe("— + —");
  });
});


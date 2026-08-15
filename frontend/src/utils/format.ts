import type { Operation } from "../types/calculator";

/** Formats finite results for display without hiding very large or small values. */
export function formatNumber(value: number): string {
  const absoluteValue = Math.abs(value);
  if (absoluteValue !== 0 && (absoluteValue >= 1e12 || absoluteValue < 1e-8)) {
    return value.toExponential(10).replace(/\.0+e/, "e").replace(/(\.\d*?)0+e/, "$1e");
  }

  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 12,
    useGrouping: true,
  }).format(value);
}

/** Builds the expression shown in the output console from the current form text. */
export function formatExpression(
  operation: Operation,
  firstOperand: string,
  secondOperand: string,
): string {
  const first = firstOperand.trim() || "—";
  const second = secondOperand.trim() || "—";

  switch (operation) {
    case "add":
      return `${first} + ${second}`;
    case "subtract":
      return `${first} − ${second}`;
    case "multiply":
      return `${first} × ${second}`;
    case "divide":
      return `${first} ÷ ${second}`;
    case "power":
      return `${first} ^ ${second}`;
    case "square-root":
      return `√${first}`;
    case "percentage":
      return `${second}% of ${first}`;
  }
}

/**
 * Single source of truth for operation labels, symbols, and arity in the UI.
 * The identifiers must match the operation segment accepted by the REST API.
 */
export const operationDefinitions = [
  { id: "add", label: "Add", symbol: "+", operandCount: 2 },
  { id: "subtract", label: "Subtract", symbol: "−", operandCount: 2 },
  { id: "multiply", label: "Multiply", symbol: "×", operandCount: 2 },
  { id: "divide", label: "Divide", symbol: "÷", operandCount: 2 },
  { id: "power", label: "Power", symbol: "xʸ", operandCount: 2 },
  { id: "square-root", label: "Square root", symbol: "√", operandCount: 1 },
  { id: "percentage", label: "Percentage", symbol: "%", operandCount: 2 },
] as const;

/** Operation identifier shared by components and the API client. */
export type Operation = (typeof operationDefinitions)[number]["id"];

/** Form fields that can receive a validation error. */
export type OperandField = "firstOperand" | "secondOperand";

/** Sparse collection because valid fields do not need an entry. */
export type FieldErrors = Partial<Record<OperandField, string>>;

/** Successful calculation payload returned by the backend. */
export interface CalculationResult {
  operation: Operation;
  result: number;
}

/** Structured error envelope used by every expected API failure. */
export interface APIErrorPayload {
  error: {
    code: string;
    message: string;
  };
}

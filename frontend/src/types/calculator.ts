export const operationDefinitions = [
  { id: "add", label: "Add", symbol: "+", operandCount: 2 },
  { id: "subtract", label: "Subtract", symbol: "−", operandCount: 2 },
  { id: "multiply", label: "Multiply", symbol: "×", operandCount: 2 },
  { id: "divide", label: "Divide", symbol: "÷", operandCount: 2 },
  { id: "power", label: "Power", symbol: "xʸ", operandCount: 2 },
  { id: "square-root", label: "Square root", symbol: "√", operandCount: 1 },
  { id: "percentage", label: "Percentage", symbol: "%", operandCount: 2 },
] as const;

export type Operation = (typeof operationDefinitions)[number]["id"];
export type OperandField = "firstOperand" | "secondOperand";
export type FieldErrors = Partial<Record<OperandField, string>>;

export interface CalculationResult {
  operation: Operation;
  result: number;
}

export interface APIErrorPayload {
  error: {
    code: string;
    message: string;
  };
}


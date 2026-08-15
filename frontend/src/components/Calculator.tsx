import { useState, type FormEvent } from "react";
import { useCalculator } from "../hooks/useCalculator";
import { operationDefinitions, type FieldErrors, type OperandField, type Operation } from "../types/calculator";
import { formatExpression } from "../utils/format";
import { validateOperands } from "../utils/validation";
import { NumericInput } from "./NumericInput";
import { OperationSelector } from "./OperationSelector";
import { ResultPanel } from "./ResultPanel";

/** Coordinates form input, validation, request state, and result presentation. */
export function Calculator() {
  const [operation, setOperation] = useState<Operation>("add");
  const [firstOperand, setFirstOperand] = useState("");
  const [secondOperand, setSecondOperand] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const { result, error, requestID, isLoading, runCalculation, reset } = useCalculator();
  const isUnary = operation === "square-root";
  const activeOperationIndex = operationDefinitions.findIndex((definition) => definition.id === operation) + 1;
  const activeOperation = operationDefinitions[activeOperationIndex - 1];

  function updateOperand(field: OperandField, value: string) {
    if (field === "firstOperand") {
      setFirstOperand(value);
    } else {
      setSecondOperand(value);
    }

    setFieldErrors((current) => ({ ...current, [field]: undefined }));
    reset();
  }

  function changeOperation(nextOperation: Operation) {
    setOperation(nextOperation);
    setFieldErrors({});
    reset();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateOperands(operation, firstOperand, secondOperand);
    setFieldErrors(validation.errors);

    if (validation.valid) {
      void runCalculation(operation, validation.operands);
    }
  }

  function clearCalculator() {
    setFirstOperand("");
    setSecondOperand("");
    setFieldErrors({});
    reset();
  }

  return (
    <div className="calculator-card">
      <div className="console-header">
        <div>
          <span className="eyebrow">Calculation module</span>
          <h2>Operator console</h2>
        </div>
        <div className="mode-readout" aria-live="polite">
          <span>MODE</span>
          <strong>
            {String(activeOperationIndex).padStart(2, "0")} / {activeOperation?.label.toUpperCase()}
          </strong>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <OperationSelector value={operation} onChange={changeOperation} />

        <div className={`operand-grid ${isUnary ? "single-operand" : ""}`}>
          <NumericInput
            id="first-operand"
            label={operation === "percentage" ? "Base value" : "First number"}
            code="IN / A"
            value={firstOperand}
            error={fieldErrors.firstOperand}
            autoFocus
            onChange={(value) => updateOperand("firstOperand", value)}
          />

          {!isUnary ? (
            <NumericInput
              id="second-operand"
              label={operation === "percentage" ? "Percentage" : "Second number"}
              code="IN / B"
              value={secondOperand}
              error={fieldErrors.secondOperand}
              onChange={(value) => updateOperand("secondOperand", value)}
            />
          ) : null}
        </div>

        <ResultPanel
          expression={formatExpression(operation, firstOperand, secondOperand)}
          result={result}
          error={error}
          requestID={requestID}
          isLoading={isLoading}
        />

        <div className="form-actions">
          <button className="clear-button" type="button" onClick={clearCalculator} disabled={isLoading}>
            Reset
          </button>
          <button className="calculate-button" type="submit" disabled={isLoading}>
            <span>{isLoading ? "Request active" : "Run operation"}</span>
            <span aria-hidden="true">↗</span>
          </button>
        </div>
      </form>
    </div>
  );
}

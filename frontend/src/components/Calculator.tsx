import { useState, type FormEvent } from "react";
import { useCalculator } from "../hooks/useCalculator";
import type { FieldErrors, OperandField, Operation } from "../types/calculator";
import { formatExpression } from "../utils/format";
import { validateOperands } from "../utils/validation";
import { NumericInput } from "./NumericInput";
import { OperationSelector } from "./OperationSelector";
import { ResultPanel } from "./ResultPanel";

export function Calculator() {
  const [operation, setOperation] = useState<Operation>("add");
  const [firstOperand, setFirstOperand] = useState("");
  const [secondOperand, setSecondOperand] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const { result, error, requestID, isLoading, runCalculation, reset } = useCalculator();
  const isUnary = operation === "square-root";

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
      <div className="card-intro">
        <div>
          <span className="eyebrow">Seven operations · one API</span>
          <h2>Make it count.</h2>
        </div>
        <span className="service-badge">
          <span className="status-dot" aria-hidden="true" />
          API powered
        </span>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <OperationSelector value={operation} onChange={changeOperation} />

        <div className={`operand-grid ${isUnary ? "single-operand" : ""}`}>
          <NumericInput
            id="first-operand"
            label={operation === "percentage" ? "Base value" : "First number"}
            value={firstOperand}
            error={fieldErrors.firstOperand}
            autoFocus
            onChange={(value) => updateOperand("firstOperand", value)}
          />

          {!isUnary ? (
            <NumericInput
              id="second-operand"
              label={operation === "percentage" ? "Percentage" : "Second number"}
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
            Clear
          </button>
          <button className="calculate-button" type="submit" disabled={isLoading}>
            {isLoading ? "Calculating…" : "Calculate"}
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </form>
    </div>
  );
}


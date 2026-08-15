import type { CalculationResult } from "../types/calculator";
import { formatNumber } from "../utils/format";

interface ResultPanelProps {
  expression: string;
  result: CalculationResult | null;
  error: string | null;
  requestID: string | null;
  isLoading: boolean;
}

/** Presents the mutually exclusive idle, loading, error, and success states. */
export function ResultPanel({ expression, result, error, requestID, isLoading }: ResultPanelProps) {
  return (
    <section className="result-panel" aria-live="polite" aria-atomic="true">
      <div className="result-heading">
        <span>OUT / VALUE</span>
        <span className="expression">{expression}</span>
      </div>

      {isLoading ? (
        <div className="result-state loading-state">
          <span className="spinner" aria-hidden="true" />
          <span>Request in transit / awaiting engine</span>
        </div>
      ) : error ? (
        <div className="result-state error-state" role="alert">
          <strong>Request rejected</strong>
          <span>{error}</span>
          {requestID ? <small>Request ID: {requestID}</small> : null}
        </div>
      ) : result ? (
        <output className="result-value" aria-label={`Calculation result: ${formatNumber(result.result)}`}>
          <span aria-hidden="true">=</span> {formatNumber(result.result)}
        </output>
      ) : (
        <div className="result-state idle-state">
          <strong>No value registered</strong>
          <span>Set the operand fields and run the selected mode.</span>
        </div>
      )}
    </section>
  );
}

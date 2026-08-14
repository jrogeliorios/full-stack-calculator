import type { CalculationResult } from "../types/calculator";
import { formatNumber } from "../utils/format";

interface ResultPanelProps {
  expression: string;
  result: CalculationResult | null;
  error: string | null;
  requestID: string | null;
  isLoading: boolean;
}

export function ResultPanel({ expression, result, error, requestID, isLoading }: ResultPanelProps) {
  return (
    <section className="result-panel" aria-live="polite" aria-atomic="true">
      <div className="result-heading">
        <span>Result</span>
        <span className="expression">{expression}</span>
      </div>

      {isLoading ? (
        <div className="result-state loading-state">
          <span className="spinner" aria-hidden="true" />
          <span>Calculating with the Go service…</span>
        </div>
      ) : error ? (
        <div className="result-state error-state" role="alert">
          <strong>Could not calculate</strong>
          <span>{error}</span>
          {requestID ? <small>Request ID: {requestID}</small> : null}
        </div>
      ) : result ? (
        <output className="result-value" aria-label={`Calculation result: ${formatNumber(result.result)}`}>
          {formatNumber(result.result)}
        </output>
      ) : (
        <div className="result-state idle-state">
          <strong>Ready when you are</strong>
          <span>Enter your numbers, then calculate.</span>
        </div>
      )}
    </section>
  );
}


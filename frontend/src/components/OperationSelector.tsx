import { operationDefinitions, type Operation } from "../types/calculator";

interface OperationSelectorProps {
  value: Operation;
  onChange: (operation: Operation) => void;
}

export function OperationSelector({ value, onChange }: OperationSelectorProps) {
  return (
    <fieldset className="operation-group">
      <legend>Choose an operation</legend>
      <div className="operation-grid">
        {operationDefinitions.map((operation) => (
          <button
            className="operation-button"
            data-active={operation.id === value}
            key={operation.id}
            onClick={() => onChange(operation.id)}
            type="button"
            aria-pressed={operation.id === value}
          >
            <span className="operation-symbol" aria-hidden="true">
              {operation.symbol}
            </span>
            <span>{operation.label}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}


interface NumericInputProps {
  id: string;
  label: string;
  value: string;
  error?: string;
  autoFocus?: boolean;
  onChange: (value: string) => void;
}

export function NumericInput({ id, label, value, error, autoFocus, onChange }: NumericInputProps) {
  const helpID = `${id}-help`;

  return (
    <div className="number-field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        autoFocus={autoFocus}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? helpID : undefined}
        placeholder="Enter a number"
      />
      {error ? (
        <span className="field-error" id={helpID} role="alert">
          {error}
        </span>
      ) : null}
    </div>
  );
}


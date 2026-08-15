interface NumericInputProps {
  id: string;
  label: string;
  code: string;
  value: string;
  error?: string;
  autoFocus?: boolean;
  onChange: (value: string) => void;
}

/** Controlled numeric field with an associated inline validation message. */
export function NumericInput({ id, label, code, value, error, autoFocus, onChange }: NumericInputProps) {
  const helpID = `${id}-help`;

  return (
    <div className="number-field">
      <div className="field-label-row">
        <label htmlFor={id}>{label}</label>
        <span className="field-code" aria-hidden="true">
          {code}
        </span>
      </div>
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

interface JsonInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error: string | null;
  count: number | null;
}

/** Labelled textarea for pasting an exported Instagram JSON file. */
export function JsonInput({ label, value, onChange, error, count }: JsonInputProps) {
  return (
    <div className="input-card">
      <div className="input-header">
        <span className="input-label">{label}</span>
        {count !== null && (
          <span className="input-count">{count.toLocaleString()} accounts</span>
        )}
      </div>
      <textarea
        className={`json-area ${error ? "error" : ""}`}
        placeholder={`Paste your ${label.toLowerCase()} JSON here…`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
      />
      {error && <p className="input-error">⚠ {error}</p>}
    </div>
  );
}

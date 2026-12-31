import { useEffect, useState } from "react";

/** Accessible quantity control with buttons and direct numeric entry. */
export default function Stepper({ qty, max = 99, onChange }) {
  const [draft, setDraft] = useState(String(qty));
  useEffect(() => setDraft(String(qty)), [qty]);

  const commit = () => {
    const parsed = Number.parseInt(draft, 10);
    if (!Number.isFinite(parsed)) {
      setDraft(String(qty));
      return;
    }
    const next = Math.max(0, Math.min(parsed, max));
    setDraft(String(next));
    if (next !== qty) onChange(next);
  };

  return (
    <div className="stepper" role="group" aria-label="Quantity">
      <button
        type="button"
        aria-label="Decrease quantity"
        disabled={qty <= 0}
        onClick={() => onChange(qty - 1)}
      >
        &#8722;
      </button>
      <input
        className="stepper-input"
        aria-label="Enter quantity"
        type="number"
        inputMode="numeric"
        min="0"
        max={max}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
        }}
      />
      <button
        type="button"
        aria-label="Increase quantity"
        disabled={qty >= max}
        onClick={() => onChange(qty + 1)}
      >
        +
      </button>
    </div>
  );
}

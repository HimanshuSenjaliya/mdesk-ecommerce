/** "− 2 +" quantity control. Calls onChange with the new quantity. */
export default function Stepper({ qty, max = 99, onChange }) {
  return (
    <div className="stepper" role="group" aria-label="Quantity">
      <button aria-label="Decrease quantity" onClick={() => onChange(qty - 1)}>−</button>
      <span aria-live="polite">{qty}</span>
      <button aria-label="Increase quantity" disabled={qty >= max} onClick={() => onChange(qty + 1)}>+</button>
    </div>
  );
}

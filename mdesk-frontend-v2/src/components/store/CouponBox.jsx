import { useState } from 'react';

export default function CouponBox({ applied, onApply }) {
  const [code, setCode] = useState('');
  return (
    <div className="coupon">
      <input placeholder="Coupon code" value={code} onChange={e => setCode(e.target.value)} />
      <button className="ghost" onClick={() => onApply(code)}>Apply coupon</button>
      {applied && <span className="ok">{applied} applied</span>}
    </div>
  );
}

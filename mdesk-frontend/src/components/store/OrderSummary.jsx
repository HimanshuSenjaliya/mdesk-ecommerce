import { money } from '../../utils/format';

/** price = server-calculated totals (needs login). Without it, show a rough pre-tax estimate. */
export default function OrderSummary({ price, estimate }) {
  if (!price) return <div className="totals"><p><span>Subtotal (before tax)</span><span>{money(estimate)}</span></p></div>;
  return (
    <div className="totals">
      <p><span>Subtotal</span><span>{money(price.subtotal)}</span></p>
      {price.discount > 0 && <p><span>Discount</span><span>− {money(price.discount)}</span></p>}
      <p><span>Tax</span><span>{money(price.tax)}</span></p>
      <p className="grand"><span>Total</span><span>{money(price.total)}</span></p>
    </div>
  );
}

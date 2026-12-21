import { useState } from 'react';
import Alert from '../common/Alert';

/** Create form for a sale order (with payment term + coupon) or a purchase order. */
export default function OrderForm({ sale, contacts, products, terms, error, onSubmit, onCancel }) {
  const [form, setForm] = useState({ contactId: '', termId: '', couponCode: '', lines: [{ productId: '', qty: 1 }] });
  const setLine = (i, key, value) => setForm({ ...form, lines: form.lines.map((l, j) => (j === i ? { ...l, [key]: value } : l)) });
  const submit = e => {
    e.preventDefault();
    onSubmit({
      contactId: +form.contactId,
      termId: form.termId ? +form.termId : undefined,
      couponCode: form.couponCode || undefined,
      items: form.lines.filter(l => l.productId).map(l => ({ productId: +l.productId, qty: +l.qty }))
    });
  };

  return (
    <form className="panel" onSubmit={submit}>
      <div className="fgrid">
        <label>{sale ? 'Customer' : 'Vendor'}
          <select required value={form.contactId} onChange={e => setForm({ ...form, contactId: e.target.value })}>
            <option value="">-</option>{contacts.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        {sale && (
          <label>Payment term
            <select required value={form.termId} onChange={e => setForm({ ...form, termId: e.target.value })}>
              <option value="">-</option>{terms.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </label>
        )}
        {sale && <label>Coupon code (optional)<input value={form.couponCode} onChange={e => setForm({ ...form, couponCode: e.target.value })} /></label>}
      </div>
      {form.lines.map((line, i) => (
        <div className="line" key={i}>
          <select value={line.productId} onChange={e => setLine(i, 'productId', e.target.value)}>
            <option value="">Product</option>
            {products.map(p => <option key={p.id} value={p.id}>{p.product_name} (stock {p.current_stock})</option>)}
          </select>
          <input type="number" min="1" value={line.qty} onChange={e => setLine(i, 'qty', e.target.value)} />
          <button type="button" className="ghost" onClick={() => setForm({ ...form, lines: form.lines.filter((_, j) => j !== i) })}>Remove</button>
        </div>
      ))}
      <Alert>{error}</Alert>
      <div className="actions">
        <button type="button" className="ghost" onClick={() => setForm({ ...form, lines: [...form.lines, { productId: '', qty: 1 }] })}>Add line</button>
        <button>Create order</button>
        <button type="button" className="ghost" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

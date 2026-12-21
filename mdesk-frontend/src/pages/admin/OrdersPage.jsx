import { useState } from 'react';
import { contactsApi, paymentTermsApi, productsApi, purchaseOrdersApi, saleOrdersApi } from '../../api/admin.api';
import { useFetch } from '../../hooks/useFetch';
import { money } from '../../utils/format';
import Alert from '../../components/common/Alert';
import DataTable from '../../components/common/DataTable';
import OrderForm from '../../components/admin/OrderForm';

// Sale and purchase orders share one page; this config holds what differs.
const CONFIG = {
  sale: { title: 'Sale orders', api: saleOrdersApi, party: 'Customer', contactTypes: ['customer', 'both'], invoiceAction: 'create-invoice', invoiceLabel: 'Create invoice' },
  purchase: { title: 'Purchase orders', api: purchaseOrdersApi, party: 'Vendor', contactTypes: ['vendor', 'both'], invoiceAction: 'create-bill', invoiceLabel: 'Create bill' }
};

export default function OrdersPage({ kind }) {
  const cfg = CONFIG[kind];
  const sale = kind === 'sale';
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const orders = useFetch(cfg.api.list, [kind]);
  const contacts = useFetch(contactsApi.list, []);
  const products = useFetch(productsApi.list, []);
  const terms = useFetch(() => (sale ? paymentTermsApi.list() : Promise.resolve([])), [kind]);

  const partyContacts = (contacts.data || []).filter(c => cfg.contactTypes.includes(c.type));
  const nameOf = id => (contacts.data || []).find(c => c.id === id)?.name || '#' + id;

  const run = async (promise) => {
    setError('');
    try { await promise; orders.reload(); return true; } catch (e) { setError(e.message); return false; }
  };
  const create = async payload => { if (await run(cfg.api.create(payload))) setCreating(false); };

  const columns = [
    { key: 'number', label: 'Number' }, { key: 'contact_id', label: cfg.party, render: r => nameOf(r.contact_id) },
    { key: 'order_date', label: 'Date' }, ...(sale ? [{ key: 'source', label: 'Source' }] : []),
    { key: 'status', label: 'Status' }, { key: 'total', label: 'Total', render: r => money(r.total) }
  ];

  return (
    <>
      <div className="between"><h2>{cfg.title}</h2><button onClick={() => setCreating(true)}>New</button></div>
      <Alert>{error || orders.error}</Alert>
      {creating && (
        <OrderForm sale={sale} contacts={partyContacts} products={products.data || []} terms={terms.data || []}
          onSubmit={create} onCancel={() => setCreating(false)} />
      )}
      <DataTable columns={columns} rows={orders.data || []} empty="No orders yet."
        actions={r => (
          <>
            {r.status === 'draft' && <button className="ghost" onClick={() => run(cfg.api.action(r.id, 'confirm'))}>Confirm</button>}
            {r.status === 'confirmed' && <button className="ghost" onClick={() => run(cfg.api.action(r.id, cfg.invoiceAction))}>{cfg.invoiceLabel}</button>}
            {r.status !== 'cancelled' && <button className="ghost danger" onClick={() => run(cfg.api.action(r.id, 'cancel'))}>Cancel</button>}
          </>
        )} />
    </>
  );
}

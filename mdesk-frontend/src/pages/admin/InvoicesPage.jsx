import { useState } from 'react';
import { contactsApi, invoicesApi, paymentsApi } from '../../api/admin.api';
import { useFetch } from '../../hooks/useFetch';
import { money } from '../../utils/format';
import Alert from '../../components/common/Alert';
import DataTable from '../../components/common/DataTable';

export default function InvoicesPage() {
  const invoices = useFetch(invoicesApi.list, []);
  const contacts = useFetch(contactsApi.list, []);
  const [error, setError] = useState('');

  const registerPayment = async inv => {
    const amount = window.prompt(`Amount to pay (balance ${money(inv.total - inv.amount_paid)})`);
    if (!amount) return;
    try { await paymentsApi.register({ invoiceId: inv.id, amount: +amount, method: 'manual' }); setError(''); invoices.reload(); }
    catch (e) { setError(e.message); }
  };

  const columns = [
    { key: 'number', label: 'Number' },
    { key: 'type', label: 'Type', render: r => (r.type === 'customer' ? 'Invoice' : 'Vendor bill') },
    { key: 'contact_id', label: 'Contact', render: r => (contacts.data || []).find(c => c.id === r.contact_id)?.name },
    { key: 'due_date', label: 'Due' },
    { key: 'total', label: 'Total', render: r => money(r.total) },
    { key: 'amount_paid', label: 'Paid', render: r => money(r.amount_paid) },
    { key: 'status', label: 'Status' }
  ];

  return (
    <>
      <h2>Invoices and bills</h2>
      <Alert>{error || invoices.error}</Alert>
      <DataTable columns={columns} rows={invoices.data || []} empty="No invoices yet. Create one from a confirmed order."
        actions={r => (
          <>
            {r.status !== 'paid' && <button className="ghost" onClick={() => registerPayment(r)}>Register payment</button>}
            <a href={invoicesApi.pdfUrl(r.id)}>PDF</a>
          </>
        )} />
    </>
  );
}

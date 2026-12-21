import { useLocation } from 'react-router-dom';
import { portalApi } from '../../api/store.api';
import { useFetch } from '../../hooks/useFetch';
import { money } from '../../utils/format';
import Alert from '../../components/common/Alert';
import DataTable from '../../components/common/DataTable';

const ORDER_COLUMNS = [
  { key: 'number', label: 'Order' }, { key: 'order_date', label: 'Date' }, { key: 'status', label: 'Status' },
  { key: 'total', label: 'Total', render: r => money(r.total) }
];
const INVOICE_COLUMNS = [
  { key: 'number', label: 'Invoice' }, { key: 'invoice_date', label: 'Date' },
  { key: 'total', label: 'Total', render: r => money(r.total) }, { key: 'amount_paid', label: 'Paid', render: r => money(r.amount_paid) },
  { key: 'status', label: 'Status' }
];

export default function AccountPage() {
  const { state } = useLocation();
  const orders = useFetch(portalApi.orders);
  const invoices = useFetch(portalApi.invoices);
  return (
    <>
      {state?.paid && <Alert type="success">Payment received. Your order is confirmed.</Alert>}
      <h2>My orders</h2>
      <Alert>{orders.error}</Alert>
      <DataTable columns={ORDER_COLUMNS} rows={orders.data || []} empty="No orders yet." />
      <h2>My invoices</h2>
      <Alert>{invoices.error}</Alert>
      <DataTable columns={INVOICE_COLUMNS} rows={invoices.data || []} empty="No invoices yet. They appear here once your order is invoiced."
        actions={r => <a href={portalApi.invoicePdfUrl(r.id)}>Download PDF</a>} />
    </>
  );
}

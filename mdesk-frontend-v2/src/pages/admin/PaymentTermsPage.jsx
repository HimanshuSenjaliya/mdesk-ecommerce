import { paymentTermsApi } from '../../api/admin.api';
import CrudPage from '../../components/admin/CrudPage';

const early = form => form.early_payment_discount; // these fields only show when early discount is on
const FIELDS = [
  { key: 'name', label: 'Name' },
  { key: 'due_days', label: 'Due in days', type: 'num', def: 0 },
  { key: 'early_payment_discount', label: 'Early payment discount', type: 'check' },
  { key: 'discount_percentage', label: 'Discount %', type: 'num', showIf: early },
  { key: 'discount_days', label: 'Discount days', type: 'num', showIf: early },
  { key: 'early_pay_discount_computation', label: 'Computed on', type: 'select', options: ['base_amount', 'total_amount'], showIf: early }
];
const COLUMNS = [
  { key: 'name', label: 'Name' }, { key: 'due_days', label: 'Due days' },
  { key: 'early_payment_discount', label: 'Early discount', render: r => (r.early_payment_discount ? 'Yes' : 'No') },
  { key: 'discount_percentage', label: '%' }, { key: 'discount_days', label: 'Within days' },
  { key: 'early_pay_discount_computation', label: 'On' }
];

export default function PaymentTermsPage() {
  return <CrudPage title="Payment terms" api={paymentTermsApi} fields={FIELDS} columns={COLUMNS} noDelete />;
}

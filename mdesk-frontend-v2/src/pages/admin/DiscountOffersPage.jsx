import { offersApi } from '../../api/admin.api';
import CrudPage from '../../components/admin/CrudPage';

const FIELDS = [
  { key: 'name', label: 'Name' },
  { key: 'discount_percentage', label: 'Discount %', type: 'num' },
  { key: 'start_date', label: 'Start date', type: 'date' },
  { key: 'end_date', label: 'End date', type: 'date' },
  { key: 'available_on', label: 'Available on', type: 'select', options: ['sales', 'website'] }
];
const COLUMNS = [
  { key: 'name', label: 'Name' }, { key: 'discount_percentage', label: '%' }, { key: 'start_date', label: 'Start' },
  { key: 'end_date', label: 'End' }, { key: 'available_on', label: 'Available on' }
];

export default function DiscountOffersPage() {
  return <CrudPage title="Discount offers" api={offersApi} fields={FIELDS} columns={COLUMNS} />;
}

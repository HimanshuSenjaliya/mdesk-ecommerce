import { contactsApi, couponsApi, offersApi } from '../../api/admin.api';
import CrudPage from '../../components/admin/CrudPage';

const FIELDS = [
  { key: 'offer_id', label: 'Discount offer', type: 'ref', refApi: offersApi },
  { key: 'code', label: 'Code' },
  { key: 'expiration_date', label: 'Expiration date', type: 'date' },
  { key: 'contact_id', label: 'Only for contact', type: 'ref', refApi: contactsApi, nullable: true }
];
const COLUMNS = [
  { key: 'code', label: 'Code' }, { key: 'offer_id', label: 'Offer #' }, { key: 'expiration_date', label: 'Expires' },
  { key: 'status', label: 'Status' }, { key: 'contact_id', label: 'Contact #' }
];

export default function CouponsPage() {
  return <CrudPage title="Coupon codes" api={couponsApi} fields={FIELDS} columns={COLUMNS} />;
}

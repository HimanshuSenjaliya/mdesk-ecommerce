import { contactsApi } from '../../api/admin.api';
import CrudPage from '../../components/admin/CrudPage';

const FIELDS = [
  { key: 'name', label: 'Name' },
  { key: 'type', label: 'Type', type: 'select', options: ['customer', 'vendor', 'both'] },
  { key: 'email', label: 'Email' }, { key: 'mobile', label: 'Mobile' },
  { key: 'city', label: 'City' }, { key: 'state', label: 'State' }, { key: 'pincode', label: 'Pincode' }
];
const COLUMNS = [
  { key: 'name', label: 'Name' }, { key: 'type', label: 'Type' }, { key: 'email', label: 'Email' },
  { key: 'mobile', label: 'Mobile' }, { key: 'city', label: 'City' }
];

export default function ContactsPage() {
  return <CrudPage title="Contacts" api={contactsApi} fields={FIELDS} columns={COLUMNS} />;
}

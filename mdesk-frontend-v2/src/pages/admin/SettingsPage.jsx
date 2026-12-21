import { useState } from 'react';
import { settingsApi } from '../../api/admin.api';
import { useFetch } from '../../hooks/useFetch';
import Alert from '../../components/common/Alert';

export default function SettingsPage() {
  const { data, error, reload } = useFetch(settingsApi.getAutomaticInvoicing, []);
  const [message, setMessage] = useState('');
  const toggle = async e => {
    await settingsApi.setAutomaticInvoicing(e.target.checked);
    setMessage('Saved.');
    reload();
  };
  return (
    <>
      <h2>Settings</h2>
      <Alert>{error}</Alert>
      <label className="check">
        <input type="checkbox" checked={!!data?.value} onChange={toggle} disabled={!data} /> Automatic invoicing
      </label>
      <p className="muted">On: a paid website order gets its customer invoice straight away. Off: only the sale order is created and you invoice it by hand.</p>
      <Alert type="success">{message}</Alert>
    </>
  );
}

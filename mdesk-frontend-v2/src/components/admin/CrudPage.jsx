import { useEffect, useState } from 'react';
import { useFetch } from '../../hooks/useFetch';
import Alert from '../common/Alert';
import DataTable from '../common/DataTable';
import FormField from './FormField';

/** Turns the form's text/checkbox values into what the API expects. */
function toPayload(form, fields) {
  const body = { ...form };
  fields.forEach(f => {
    if (f.type === 'tags') body[f.key] = String(body[f.key] || '').split(',').map(s => s.trim()).filter(Boolean);
    if (f.type === 'check') body[f.key] = body[f.key] ? 1 : 0;
    if (f.type === 'num' || f.type === 'ref') body[f.key] = body[f.key] === '' || body[f.key] == null ? null : Number(body[f.key]);
  });
  return body;
}

/**
 * Generic list + create/edit form for a REST resource.
 * Props: title, api (createResource), fields, columns, noDelete, rowActions(row, reload, setError)
 * A field may have showIf(form) to appear conditionally, and def for a default value.
 */
export default function CrudPage({ title, api, fields, columns, noDelete, rowActions }) {
  const { data: rows, error: loadError, reload } = useFetch(api.list, [api]);
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const [refs, setRefs] = useState({});

  useEffect(() => {
    fields.filter(f => f.type === 'ref').forEach(f => f.refApi.list().then(list => setRefs(r => ({ ...r, [f.key]: list }))));
  }, [fields]);

  const openNew = () => { setError(''); setForm(Object.fromEntries(fields.map(f => [f.key, f.def ?? '']))); };
  const openEdit = row => {
    setError('');
    const values = { ...row };
    fields.forEach(f => { if (f.type === 'tags') values[f.key] = (row[f.key] || []).join(', '); });
    setForm(values);
  };
  const save = async e => {
    e.preventDefault();
    try {
      const body = toPayload(form, fields);
      if (form.id) await api.update(form.id, body); else await api.create(body);
      setForm(null); reload();
    } catch (err) { setError(err.message); }
  };
  const remove = async row => {
    if (!window.confirm('Delete this record?')) return;
    try { await api.remove(row.id); reload(); } catch (err) { setError(err.message); }
  };

  return (
    <>
      <div className="between"><h2>{title}</h2><button onClick={openNew}>New</button></div>
      <Alert>{error || loadError}</Alert>
      {form && (
        <form className="panel" onSubmit={save}>
          <div className="fgrid">
            {fields.filter(f => !f.showIf || f.showIf(form)).map(f => (
              <FormField key={f.key} field={f} value={form[f.key]} refOptions={refs[f.key]}
                onChange={(key, value) => setForm({ ...form, [key]: value })} />
            ))}
          </div>
          <div className="actions"><button>Save</button><button type="button" className="ghost" onClick={() => setForm(null)}>Cancel</button></div>
        </form>
      )}
      <DataTable columns={columns} rows={rows || []} empty="Nothing here yet. Use New to add one."
        actions={row => (
          <>
            <button className="ghost" onClick={() => openEdit(row)}>Edit</button>
            {rowActions?.(row, reload, setError)}
            {!noDelete && <button className="ghost danger" onClick={() => remove(row)}>Delete</button>}
          </>
        )} />
    </>
  );
}

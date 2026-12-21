import { useState } from 'react';
import Alert from '../common/Alert';

/**
 * Shared form for login and signup. fields: [[key, label, inputType, required], ...]
 * header = extra content under the title (e.g. the role switch); submitLabel defaults to the title.
 */
export default function AuthForm({ title, submitLabel, header, fields, onSubmit, footer }) {
  const [values, setValues] = useState({});
  const [error, setError] = useState('');
  const submit = async e => {
    e.preventDefault();
    try { await onSubmit(values); } catch (err) { setError(err.message); }
  };
  return (
    <form className="auth" onSubmit={submit}>
      <h2>{title}</h2>
      {header}
      {fields.map(([key, label, type, required]) => (
        <label key={key}>{label}
          <input type={type || 'text'} required={required} onChange={e => setValues({ ...values, [key]: e.target.value })} />
        </label>
      ))}
      <Alert>{error}</Alert>
      <button>{submitLabel || title}</button>
      {footer}
    </form>
  );
}
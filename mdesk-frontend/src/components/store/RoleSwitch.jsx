const OPTIONS = [['customer', 'Customer'], ['admin', 'Admin']];

/** Two-button switch used on the login and signup screens. */
export default function RoleSwitch({ role, onChange }) {
  return (
    <div className="role-switch" role="group" aria-label="Account type">
      {OPTIONS.map(([value, label]) => (
        <button key={value} type="button" aria-pressed={role === value} onClick={() => onChange(value)}>{label}</button>
      ))}
    </div>
  );
}
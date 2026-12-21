import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AuthForm from '../../components/store/AuthForm';
import RoleSwitch from '../../components/store/RoleSwitch';

const CUSTOMER_FIELDS = [
  ['name', 'Full name', 'text', true], ['email', 'Email', 'email', true], ['password', 'Password', 'password', true],
  ['mobile', 'Mobile'], ['city', 'City'], ['state', 'State'], ['pincode', 'Pincode']
];
const ADMIN_FIELDS = [
  ['name', 'Full name', 'text', true], ['email', 'Email', 'email', true], ['password', 'Password', 'password', true],
  ['mobile', 'Mobile'], ['adminCode', 'Admin access code', 'password', true]
];

export default function SignupPage() {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const role = params.get('as') === 'admin' ? 'admin' : 'customer';

  return (
    <AuthForm
      key={role}
      title="Sign up"
      submitLabel={role === 'admin' ? 'Create admin account' : 'Create account'}
      header={
        <>
          <RoleSwitch role={role} onChange={r => setParams({ as: r })} />
          {role === 'admin' && <p className="muted">Admin accounts need the access code set by the store owner.</p>}
        </>
      }
      fields={role === 'admin' ? ADMIN_FIELDS : CUSTOMER_FIELDS}
      onSubmit={async values => {
        const user = await signup({ ...values, role }); // signup also logs the user in
        navigate(user.role === 'internal' ? '/admin' : '/');
      }}
      footer={<p className="muted">Already registered? <Link to={`/login?as=${role}`}>Log in</Link></p>}
    />
  );
}
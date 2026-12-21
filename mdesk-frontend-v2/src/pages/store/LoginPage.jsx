import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AuthForm from '../../components/store/AuthForm';
import RoleSwitch from '../../components/store/RoleSwitch';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const role = params.get('as') === 'admin' ? 'admin' : 'customer'; // /login?as=admin opens the admin tab

  return (
    <AuthForm
      key={role} // resets the form when switching tabs
      title="Log in"
      submitLabel={role === 'admin' ? 'Log in as admin' : 'Log in'}
      header={<RoleSwitch role={role} onChange={r => setParams({ as: r })} />}
      fields={[['email', 'Email', 'email', true], ['password', 'Password', 'password', true]]}
      onSubmit={async values => {
        const user = await login({ ...values, role });
        navigate(user.role === 'internal' ? '/admin' : '/');
      }}
      footer={<p className="muted">New here? <Link to={`/signup?as=${role}`}>Create {role === 'admin' ? 'an admin' : 'a customer'} account</Link></p>}
    />
  );
}
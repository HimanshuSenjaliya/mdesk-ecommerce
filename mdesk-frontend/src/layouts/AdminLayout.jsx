import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ADMIN_NAV } from '../constants/adminNav';

export default function AdminLayout() {
  const { logout } = useAuth();
  return (
    <div className="admin">
      <aside>
        <Link to="/" className="brand">MDesk</Link>
        <small>Backend</small>
        {ADMIN_NAV.map(([path, label]) => <NavLink key={path} to={`/admin/${path}`}>{label}</NavLink>)}
        <Link to="/">View store</Link>
        <button className="link" onClick={logout}>Log out</button>
      </aside>
      <section><Outlet /></section>
    </div>
  );
}

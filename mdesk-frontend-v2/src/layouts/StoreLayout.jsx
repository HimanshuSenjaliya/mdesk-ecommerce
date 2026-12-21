import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function StoreLayout() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  return (
    <>
      <header className="top">
        <Link to="/" className="brand">MDesk</Link>
        <nav>
          <Link to="/">Shop</Link>
          <Link to="/cart">Cart{count > 0 && <b className="pill">{count}</b>}</Link>
          {user ? (
            <>
              <Link to="/account">My orders</Link>
              {user.role === 'internal' && <Link to="/admin">Admin</Link>}
              <button className="link" onClick={logout}>Log out ({user.name})</button>
            </>
          ) : (
            <><Link to="/login">Log in</Link><Link to="/signup">Sign up</Link></>
          )}
        </nav>
      </header>
      <main className="wrap"><Outlet /></main>
    </>
  );
}

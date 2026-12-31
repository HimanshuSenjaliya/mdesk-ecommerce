import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function StoreLayout() {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { count } = useCart();
  return (
    <>
      <header className="market-header">
        <div className="market-mainbar">
          <Link to="/" className="brand">
            <span className="brand-mark">M</span>Desk
          </Link>
          <form
            className="market-search"
            onSubmit={(e) => {
              e.preventDefault();
              navigate(`/?q=${encodeURIComponent(query.trim())}`);
            }}
          >
            <input
              aria-label="Search products"
              placeholder="Search for shirts, kurtas, pants..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button aria-label="Search">Search</button>
          </form>
          <nav>
            <NavLink to="/" end className="nav-action">
              <span className="nav-icon" aria-hidden="true">
                ⌕
              </span>
              <span>Shop</span>
            </NavLink>
            <NavLink to="/cart" className="nav-action cart-nav">
              <span className="nav-icon" aria-hidden="true">
                ▱
              </span>
              <span>Cart</span>
              {count > 0 && <b className="pill">{count}</b>}
            </NavLink>
            {user ? (
              <>
                <NavLink to="/account" className="nav-action">
                  <span className="nav-icon" aria-hidden="true">
                    ☷
                  </span>
                  <span>Orders</span>
                </NavLink>
                {user.role === "internal" && (
                  <Link className="nav-action" to="/admin">
                    Admin
                  </Link>
                )}
                <div className="account-nav">
                  <span className="account-avatar" aria-hidden="true">
                    {(user.name || "U").trim().charAt(0).toUpperCase()}
                  </span>
                  <span className="account-nav-name" title={user.name}>
                    Hi, {user.name?.split(" ")[0] || "there"}
                  </span>
                  <button
                    className="logout-button"
                    onClick={logout}
                    title={`Sign out of ${user.name}`}
                  >
                    <span aria-hidden="true">↗</span>
                    <span>Sign out</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/login">Log in</Link>
                <Link to="/signup">Sign up</Link>
              </>
            )}
          </nav>
        </div>
        <div className="market-categories">
          <Link to="/?category=men">Men</Link>
          <Link to="/?category=women">Women</Link>
          <Link to="/?category=children">Kids</Link>
          <Link to="/?type=shirt">Shirts</Link>
          <Link to="/?type=kurta">Kurtas</Link>
          <Link to="/?type=pant">Pants</Link>
        </div>
      </header>
      <main className="wrap">
        <Outlet />
      </main>
    </>
  );
}

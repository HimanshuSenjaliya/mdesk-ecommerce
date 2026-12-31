import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { ADMIN_NAV } from "../constants/adminNav";
import { useAuth } from "../context/AuthContext";

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const currentPage =
    ADMIN_NAV.find(([path]) =>
      location.pathname.startsWith(`/admin/${path}`),
    )?.[1] || "Dashboard";
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link to="/admin" className="admin-brand">
          <span className="admin-brand-mark">M</span>
          <span>MDesk</span>
        </Link>
        <div className="admin-workspace-label">STORE MANAGEMENT</div>
        <nav className="admin-nav" aria-label="Admin navigation">
          {ADMIN_NAV.map(([path, label]) => (
            <NavLink key={path} to={`/admin/${path}`}>
              <span className="admin-nav-mark" aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="admin-sidebar-bottom">
          <Link className="store-link" to="/">
            View storefront <span aria-hidden="true">↗</span>
          </Link>
          <div className="admin-user">
            <span className="admin-user-avatar">
              {(user?.name || "A").trim().charAt(0).toUpperCase()}
            </span>
            <span className="admin-user-name" title={user?.name}>
              {user?.name || "Administrator"}
              <small>Store admin</small>
            </span>
            <button
              className="admin-logout"
              onClick={logout}
              aria-label="Log out"
              title="Log out"
            >
              ↗
            </button>
          </div>
        </div>
      </aside>
      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <span>Workspace</span>
            <b aria-hidden="true">/</b>
            <strong>{currentPage}</strong>
          </div>
          <span className="admin-topbar-status">
            <i /> Store workspace
          </span>
        </header>
        <div className="admin-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

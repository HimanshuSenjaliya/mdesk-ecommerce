import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/** Logged out -> login screen (admin tab for admin pages). Wrong role -> home. */
export default function ProtectedRoute({ role, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to={role === 'internal' ? '/login?as=admin' : '/login'} replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;
  return children;
}
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/auth';

export function ProtectedRoute() {
  const location = useLocation();
  const { isAuthenticated, status } = useAuthStore();

  if (status === 'idle' || status === 'loading') {
    return <div className="p-6 text-sm text-slate-500 dark:text-slate-400">Ładowanie sesji...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

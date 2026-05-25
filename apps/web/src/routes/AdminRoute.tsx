import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/auth';

export function AdminRoute() {
  const { isAuthenticated, status, user } = useAuthStore();

  if (status === 'idle' || status === 'loading') {
    return <div className="p-6 text-sm text-slate-500 dark:text-slate-400">Ładowanie sesji...</div>;
  }

  if (!isAuthenticated || user?.role !== 'admin') {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

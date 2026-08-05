import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useTranslations } from '@/context/LocaleContext';

export function ProtectedRoute({ permission = null }) {
  const { user, loading } = useAuth();
  const { t } = useTranslations();
  const location = useLocation();
  const { hasPermission } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100 text-gray-600 dark:bg-gray-900 dark:text-gray-300">
        {t('Loading')}
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (permission && !hasPermission(permission)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

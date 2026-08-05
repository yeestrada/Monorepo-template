import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { useAuth } from '@/context/AuthContext';
import { useTranslations } from '@/context/LocaleContext';

export default function UserDashboard() {
  const { user } = useAuth();
  const { t } = useTranslations();

  return (
    <AuthenticatedLayout
      header={<h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">{t('dashboard.user.title')}</h2>}
    >
      <div className="p-6">
        <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-600 dark:bg-gray-800">
          <p className="font-medium text-gray-900 dark:text-gray-100">
            {t('dashboard.user.hello', { name: user?.name || '' })}
          </p>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            {t('dashboard.user.role_line', { role: user?.role?.name || t('dashboard.user.no_role') })}
          </p>
        </div>
      </div>
    </AuthenticatedLayout>
  );
}

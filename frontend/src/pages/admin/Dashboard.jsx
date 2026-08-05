import { useEffect, useState } from 'react';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import api from '@/api/client';
import { useTranslations } from '@/context/LocaleContext';

export default function AdminDashboard() {
  const { t } = useTranslations();
  const [stats, setStats] = useState({ users: 0, roles: 0, permissions: 0 });

  useEffect(() => {
    api.get('/admin/dashboard').then(({ data }) => setStats(data.stats || {}));
  }, []);

  return (
    <AuthenticatedLayout
      showAdminSidebar
      header={<h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">{t('dashboard.admin.title')}</h2>}
    >
      <div className="p-4 sm:p-6">
        <div className="rounded-lg border border-gray-300 bg-white p-5 shadow-sm dark:border-gray-600 dark:bg-gray-800/40 dark:ring-1 dark:ring-gray-700">
          <p className="font-medium text-gray-900 dark:text-gray-100">{t('dashboard.admin.welcome')}</p>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{t('dashboard.admin.placeholder')}</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {[
              [t('admin.menu.users'), stats.users],
              [t('admin.menu.roles'), stats.roles],
              [t('admin.menu.permissions'), stats.permissions],
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-600 dark:bg-gray-800">
                <div className="text-sm text-gray-500 dark:text-gray-400">{label}</div>
                <div className="mt-1 text-2xl font-semibold text-primary-700 dark:text-primary-300">{value ?? 0}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AuthenticatedLayout>
  );
}

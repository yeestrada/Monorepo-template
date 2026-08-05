import { Link, useLocation, useNavigate } from 'react-router-dom';
import { cloneElement, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useTranslations } from '@/context/LocaleContext';
import AdminSidebar from '@/components/AdminSidebar';
import LanguageSelector from '@/components/LanguageSelector';
import ThemeToggle from '@/components/ThemeToggle';
import PreferencesModal from '@/components/PreferencesModal';
import AppLogo from '@/components/AppLogo';

export default function AuthenticatedLayout({ header, children, showAdminSidebar = false }) {
  const { user, logout } = useAuth();
  const { t } = useTranslations();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [preferencesOpen, setPreferencesOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const openPreferences = () => {
    setMenuOpen(false);
    setPreferencesOpen(true);
  };

  const sidebar = showAdminSidebar ? (
    <AdminSidebar
      sidebarOpen={sidebarOpen}
      onToggleSidebar={() => setSidebarOpen((v) => !v)}
      currentPath={location.pathname}
    />
  ) : null;

  return (
    <div className="flex min-h-screen flex-col bg-gray-100 dark:bg-gray-900">
      <nav className="border-b border-gray-100 bg-white dark:border-gray-700 dark:bg-gray-800">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 justify-between">
            <div className="flex items-center gap-8">
              <AppLogo imgClassName="h-12 w-auto object-contain" />
              <Link
                to={user?.is_admin || user?.role?.slug === 'admin' ? '/admin' : '/dashboard'}
                className="hidden text-sm font-medium text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-gray-100 sm:inline"
              >
                {t('Panel')}
              </Link>
            </div>

            <div className="relative flex items-center gap-3">
              <ThemeToggle buttonClass="border border-gray-200 dark:border-gray-600" />
              <LanguageSelector buttonClass="border border-gray-200 dark:border-gray-600" />
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="inline-flex items-center rounded-md border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-600 hover:text-gray-800 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300 dark:hover:text-gray-100"
              >
                {user?.name}
                <svg className="-me-0.5 ms-2 h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
              {menuOpen && (
                <div className="absolute right-0 top-full z-20 mt-2 w-48 rounded-md border border-gray-100 bg-white py-1 shadow-lg dark:border-gray-600 dark:bg-gray-800">
                  <button
                    type="button"
                    onClick={openPreferences}
                    className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700"
                  >
                    {t('Preferences')}
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700"
                  >
                    {t('Log out')}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>

      {header && (
        <header className="bg-white shadow dark:bg-gray-800">
          <div className="px-4 py-4 text-gray-800 dark:text-gray-100 sm:px-6 lg:px-8">{header}</div>
        </header>
      )}

      <div className="flex min-h-0 flex-1">
        {sidebar && (
          <div
            className={`hidden shrink-0 border-r border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800 sm:block ${
              sidebarOpen ? 'w-64' : 'w-16'
            }`}
          >
            {cloneElement(sidebar, { sidebarOpen, onToggleSidebar: () => setSidebarOpen((v) => !v) })}
          </div>
        )}
        <main className="min-w-0 flex-1">{children}</main>
      </div>

      <PreferencesModal show={preferencesOpen} onClose={() => setPreferencesOpen(false)} />
    </div>
  );
}

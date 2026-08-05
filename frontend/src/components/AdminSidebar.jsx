import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useTranslations } from '@/context/LocaleContext';

function DashboardIcon({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0h6" />
    </svg>
  );
}

function RolesIcon({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.5 6h9.75M10.5 12h9.75M10.5 18H15M4.75 6h.008v.008H4.75V6zm0 6h.008v.008H4.75V12zm0 6h.008v.008H4.75V18z" />
    </svg>
  );
}

function UsersIcon({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-1a4 4 0 00-4-4h-1M9 20H4v-1a4 4 0 014-4h1m3-3a4 4 0 100-8 4 4 0 000 8zm6 0a4 4 0 10-2.646-7.018" />
    </svg>
  );
}

function PermissionsIcon({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  );
}

function ConfigIcon({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

const linkClass = (active) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${
    active
      ? 'bg-primary-50 text-primary-700 dark:bg-primary-500/30 dark:text-gray-100'
      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-gray-100'
  }`;

const navItems = [
  { to: '/admin/roles', permission: 'roles.manage', labelKey: 'admin.menu.roles', Icon: RolesIcon },
  { to: '/admin/users', permission: 'users.manage', labelKey: 'admin.menu.users', Icon: UsersIcon },
  {
    to: '/admin/permissions',
    permission: 'permissions.manage',
    labelKey: 'admin.menu.permissions',
    Icon: PermissionsIcon,
  },
  { to: '/admin/config', permission: 'config.manage', labelKey: 'admin.menu.config', Icon: ConfigIcon },
];

export default function AdminSidebar({ sidebarOpen = true, onToggleSidebar, currentPath = '' }) {
  const { t } = useTranslations();
  const { hasPermission } = useAuth();

  const visibleItems = navItems.filter((item) => hasPermission(item.permission));

  return (
    <aside className="flex h-full flex-col">
      <div className={`flex items-center gap-1 px-2 py-2 ${sidebarOpen ? '' : 'justify-center'}`}>
        <Link
          to="/admin"
          className={`flex min-w-0 flex-1 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
            currentPath === '/admin'
              ? 'bg-primary-50 text-primary-700 dark:bg-primary-500/30 dark:text-gray-100'
              : 'text-gray-600 hover:bg-white hover:text-gray-900 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-gray-100'
          }`}
        >
          <DashboardIcon />
          {sidebarOpen && <span className="truncate">{t('admin.menu.dashboard')}</span>}
        </Link>
        <button
          type="button"
          onClick={onToggleSidebar}
          className="flex shrink-0 items-center justify-center rounded-lg p-2 text-gray-500 transition hover:bg-white hover:text-gray-700 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-gray-100"
          aria-label={sidebarOpen ? t('admin.menu.collapse') : t('admin.menu.expand')}
          title={sidebarOpen ? t('admin.menu.collapse') : t('admin.menu.expand')}
        >
          {sidebarOpen ? (
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            </svg>
          ) : (
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
            </svg>
          )}
        </button>
      </div>

      <nav className={`flex flex-1 flex-col gap-1 px-4 pb-4 pt-1 ${sidebarOpen ? '' : 'hidden'}`}>
        {visibleItems.length > 0 && (
          <>
            <div className="mb-1 mt-4 px-3 text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">
              {t('admin.menu.administration')}
            </div>
            {visibleItems.map(({ to, labelKey, Icon }) => (
              <Link key={to} to={to} className={linkClass(currentPath.startsWith(to))}>
                <span className="flex items-center gap-2">
                  <Icon />
                  <span>{t(labelKey)}</span>
                </span>
              </Link>
            ))}
          </>
        )}
      </nav>
    </aside>
  );
}

import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useTranslations } from '@/context/LocaleContext';
import LanguageSelector from '@/components/LanguageSelector';
import ThemeToggle from '@/components/ThemeToggle';
import AppLogo from '@/components/AppLogo';

export default function Welcome() {
  const { user, isAdmin } = useAuth();
  const { t } = useTranslations();

  return (
    <div className="min-h-screen bg-gradient-to-br from-secondary-800 via-secondary-700 to-primary-800 text-white">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <AppLogo imgClassName="h-14 w-auto object-contain" />
        <div className="flex items-center gap-3">
          <ThemeToggle buttonClass="border border-white/20 bg-black/20 text-white hover:bg-black/40" />
          <LanguageSelector buttonClass="border border-white/20 bg-black/20 text-white hover:bg-black/40" />
          {user ? (
            <Link
              to={isAdmin ? '/admin' : '/dashboard'}
              className="rounded-lg bg-white/10 px-4 py-2 text-sm font-medium backdrop-blur hover:bg-white/20"
            >
              {t('welcome.go_to_dashboard')}
            </Link>
          ) : (
            <Link
              to="/login"
              className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-secondary-800 hover:bg-gray-100"
            >
              {t('welcome.sign_in')}
            </Link>
          )}
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-8 px-6 pb-20 pt-16">
        <p className="text-sm uppercase tracking-[0.2em] text-secondary-200">{t('welcome.eyebrow')}</p>
        <h1 className="max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">{t('welcome.headline')}</h1>
        <p className="max-w-2xl text-lg text-secondary-100">{t('welcome.support')}</p>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/login"
            className="rounded-lg bg-primary-500 px-5 py-3 text-sm font-semibold text-white hover:bg-primary-600"
          >
            {t('welcome.enter')}
          </Link>
          <a
            href="#modulos"
            className="rounded-lg border border-white/30 px-5 py-3 text-sm font-semibold hover:bg-white/10"
          >
            {t('welcome.see_modules')}
          </a>
        </div>

        <section id="modulos" className="mt-10 grid gap-4 sm:grid-cols-3">
          {[
            ['welcome.module_users', 'welcome.module_users_desc'],
            ['welcome.module_roles', 'welcome.module_roles_desc'],
            ['welcome.module_permissions', 'welcome.module_permissions_desc'],
          ].map(([title, desc]) => (
            <div key={title} className="rounded-xl border border-white/15 bg-white/5 p-5 backdrop-blur">
              <h2 className="text-lg font-semibold">{t(title)}</h2>
              <p className="mt-2 text-sm text-secondary-100">{t(desc)}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}

import { useEffect, useState } from 'react';
import Modal from '@/components/Modal';
import api from '@/api/client';
import { useAuth } from '@/context/AuthContext';
import { useTranslations } from '@/context/LocaleContext';

const inputClass =
  'mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100';

export default function PreferencesModal({ show, onClose }) {
  const { user, persistUser, refreshUser, logout } = useAuth();
  const { t } = useTranslations();

  const [profile, setProfile] = useState({ name: '', email: '' });
  const [password, setPassword] = useState({
    current_password: '',
    password: '',
    password_confirmation: '',
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [passwordErrors, setPasswordErrors] = useState({});
  const [profileMessage, setProfileMessage] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (show && user) {
      setProfile({ name: user.name || '', email: user.email || '' });
      setPassword({ current_password: '', password: '', password_confirmation: '' });
      setProfileErrors({});
      setPasswordErrors({});
      setProfileMessage('');
      setPasswordMessage('');
    }
  }, [show, user]);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileErrors({});
    setProfileMessage('');
    try {
      const { data } = await api.put('/profile', profile);
      if (persistUser) {
        persistUser(data.user);
      } else {
        await refreshUser();
      }
      setProfileMessage(data.message || t('preferences.profile_updated'));
    } catch (err) {
      setProfileErrors(err.response?.data?.errors || {});
      setProfileMessage(err.response?.data?.message || '');
    } finally {
      setSavingProfile(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setSavingPassword(true);
    setPasswordErrors({});
    setPasswordMessage('');
    try {
      const { data } = await api.put('/profile/password', password);
      setPassword({ current_password: '', password: '', password_confirmation: '' });
      setPasswordMessage(data.message || t('preferences.password_updated'));
      if (data.requires_relogin) {
        await logout();
        window.location.href = '/login';
        return;
      }
    } catch (err) {
      setPasswordErrors(err.response?.data?.errors || {});
      setPasswordMessage(err.response?.data?.message || '');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <Modal show={show} onClose={onClose} title={t('preferences.title')} maxWidth="lg">
      <div className="space-y-8">
        <section>
          <h4 className="text-base font-semibold text-gray-900 dark:text-gray-100">
            {t('preferences.profile_section')}
          </h4>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {t('preferences.profile_description')}
          </p>
          <form onSubmit={saveProfile} className="mt-4 space-y-3">
            {profileMessage && (
              <div className="rounded-md bg-primary-50 px-3 py-2 text-sm text-primary-800 dark:bg-primary-500/20 dark:text-primary-200">
                {profileMessage}
              </div>
            )}
            <div>
              <label className="text-sm font-medium">{t('preferences.name')}</label>
              <input
                className={inputClass}
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                required
              />
              {profileErrors.name && <p className="mt-1 text-xs text-red-600">{profileErrors.name[0]}</p>}
            </div>
            <div>
              <label className="text-sm font-medium">{t('preferences.email')}</label>
              <input
                type="email"
                className={inputClass}
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                required
              />
              {profileErrors.email && <p className="mt-1 text-xs text-red-600">{profileErrors.email[0]}</p>}
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingProfile}
                className="rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-60"
              >
                {savingProfile ? t('preferences.saving') : t('preferences.save_profile')}
              </button>
            </div>
          </form>
        </section>

        <section className="border-t border-gray-200 pt-6 dark:border-gray-700">
          <h4 className="text-base font-semibold text-gray-900 dark:text-gray-100">
            {t('preferences.password_section')}
          </h4>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {t('preferences.password_description')}
          </p>
          <form onSubmit={savePassword} className="mt-4 space-y-3">
            {passwordMessage && (
              <div className="rounded-md bg-primary-50 px-3 py-2 text-sm text-primary-800 dark:bg-primary-500/20 dark:text-primary-200">
                {passwordMessage}
              </div>
            )}
            <div>
              <label className="text-sm font-medium">{t('preferences.current_password')}</label>
              <input
                type="password"
                className={inputClass}
                value={password.current_password}
                onChange={(e) => setPassword({ ...password, current_password: e.target.value })}
                required
              />
              {passwordErrors.current_password && (
                <p className="mt-1 text-xs text-red-600">{passwordErrors.current_password[0]}</p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium">{t('preferences.new_password')}</label>
              <input
                type="password"
                className={inputClass}
                value={password.password}
                onChange={(e) => setPassword({ ...password, password: e.target.value })}
                required
              />
              {passwordErrors.password && (
                <p className="mt-1 text-xs text-red-600">{passwordErrors.password[0]}</p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium">{t('preferences.confirm_password')}</label>
              <input
                type="password"
                className={inputClass}
                value={password.password_confirmation}
                onChange={(e) => setPassword({ ...password, password_confirmation: e.target.value })}
                required
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-md border border-gray-300 px-4 py-2 text-sm dark:border-gray-600"
              >
                {t('preferences.cancel')}
              </button>
              <button
                type="submit"
                disabled={savingPassword}
                className="rounded-md bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-60"
              >
                {savingPassword ? t('preferences.saving') : t('preferences.save_password')}
              </button>
            </div>
          </form>
        </section>
      </div>
    </Modal>
  );
}

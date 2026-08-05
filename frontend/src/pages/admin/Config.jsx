import { useEffect, useState } from 'react';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import Modal from '@/components/Modal';
import api from '@/api/client';
import { useTranslations } from '@/context/LocaleContext';

const inputClass =
  'mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100';

const defaultMail = {
  mailer: 'smtp',
  host: '',
  port: '587',
  encryption: 'tls',
  username: '',
  password: '',
  from_address: '',
  from_name: '',
};

const defaultStripe = {
  enabled: false,
  mode: 'test',
  public_key: '',
  secret_key: '',
  webhook_secret: '',
};

function MailIcon({ className = 'h-8 w-8' }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
      />
    </svg>
  );
}

function StripeIcon({ className = 'h-8 w-8' }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.8}
        d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
      />
    </svg>
  );
}

export default function ConfigPage() {
  const { t } = useTranslations();
  const [mail, setMail] = useState(defaultMail);
  const [stripe, setStripe] = useState(defaultStripe);
  const [mailOpen, setMailOpen] = useState(false);
  const [stripeOpen, setStripeOpen] = useState(false);
  const [mailForm, setMailForm] = useState(defaultMail);
  const [stripeForm, setStripeForm] = useState(defaultStripe);
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const { data } = await api.get('/admin/config');
      const nextMail = { ...defaultMail, ...(data.settings?.mail || {}) };
      const nextStripe = {
        ...defaultStripe,
        ...(data.settings?.stripe || {}),
        enabled: data.settings?.stripe?.enabled === '1' || data.settings?.stripe?.enabled === true,
      };
      setMail(nextMail);
      setStripe(nextStripe);
    } catch {
      setMessage(t('admin.config.load_error'));
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openMail = () => {
    setMailForm({ ...mail, password: mail.password_set ? '********' : '' });
    setMailOpen(true);
  };

  const openStripe = () => {
    setStripeForm({
      ...stripe,
      secret_key: stripe.secret_key_set ? '********' : '',
      webhook_secret: stripe.webhook_secret_set ? '********' : '',
    });
    setStripeOpen(true);
  };

  const saveMail = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const { data } = await api.put('/admin/config/mail', mailForm);
      setMail(data.mail);
      setMessage(data.message || t('admin.config.mail.updated'));
      setMailOpen(false);
    } catch (err) {
      setMessage(err.response?.data?.message || t('admin.config.save_error'));
    } finally {
      setSaving(false);
    }
  };

  const saveStripe = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const { data } = await api.put('/admin/config/stripe', {
        ...stripeForm,
        enabled: !!stripeForm.enabled,
      });
      setStripe({
        ...data.stripe,
        enabled: data.stripe.enabled === '1' || data.stripe.enabled === true,
      });
      setMessage(data.message || t('admin.config.stripe.updated'));
      setStripeOpen(false);
    } catch (err) {
      setMessage(err.response?.data?.message || t('admin.config.save_error'));
    } finally {
      setSaving(false);
    }
  };

  const cards = [
    {
      key: 'mail',
      title: t('admin.config.mail.title'),
      description: t('admin.config.mail.description'),
      icon: <MailIcon className="h-8 w-8 text-primary-600 dark:text-primary-300" />,
      meta: mail.host || mail.from_address || '—',
      onClick: openMail,
    },
    {
      key: 'stripe',
      title: t('admin.config.stripe.title'),
      description: t('admin.config.stripe.description'),
      icon: <StripeIcon className="h-8 w-8 text-secondary-600 dark:text-secondary-300" />,
      meta: stripe.enabled
        ? `${t('admin.config.stripe.enabled')} · ${stripe.mode === 'live' ? t('admin.config.stripe.mode_live') : t('admin.config.stripe.mode_test')}`
        : '—',
      onClick: openStripe,
    },
  ];

  return (
    <AuthenticatedLayout
      showAdminSidebar
      header={<h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">{t('admin.config.title')}</h2>}
    >
      <div className="p-4 sm:p-6">
        <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">{t('admin.config.description')}</p>
        {message && (
          <div className="mb-4 rounded-md bg-primary-50 px-3 py-2 text-sm text-primary-800 dark:bg-primary-500/20 dark:text-primary-200">
            {message}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          {cards.map((card) => (
            <button
              key={card.key}
              type="button"
              onClick={card.onClick}
              className="rounded-xl border border-gray-200 bg-white p-5 text-left shadow-sm transition hover:border-primary-300 hover:shadow-md dark:border-gray-600 dark:bg-gray-800 dark:hover:border-primary-500"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{card.title}</h3>
                  <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{card.description}</p>
                  <p className="mt-3 text-xs font-medium uppercase tracking-wide text-gray-400">{card.meta}</p>
                </div>
                {card.icon}
              </div>
              <div className="mt-4 text-sm font-medium text-primary-700 dark:text-primary-300">
                {t('admin.config.configure')} →
              </div>
            </button>
          ))}
        </div>
      </div>

      <Modal show={mailOpen} onClose={() => setMailOpen(false)} title={t('admin.config.mail.title')} maxWidth="lg">
        <form onSubmit={saveMail} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-sm font-medium">{t('admin.config.mail.mailer')}</label>
              <select
                className={inputClass}
                value={mailForm.mailer}
                onChange={(e) => setMailForm({ ...mailForm, mailer: e.target.value })}
              >
                <option value="smtp">SMTP</option>
                <option value="log">Log</option>
                <option value="sendmail">Sendmail</option>
                <option value="array">Array</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">{t('admin.config.mail.encryption')}</label>
              <select
                className={inputClass}
                value={mailForm.encryption || ''}
                onChange={(e) => setMailForm({ ...mailForm, encryption: e.target.value })}
              >
                <option value="">{t('admin.config.mail.encryption_none')}</option>
                <option value="tls">TLS</option>
                <option value="ssl">SSL</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">{t('admin.config.mail.host')}</label>
              <input className={inputClass} value={mailForm.host} onChange={(e) => setMailForm({ ...mailForm, host: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium">{t('admin.config.mail.port')}</label>
              <input className={inputClass} value={mailForm.port} onChange={(e) => setMailForm({ ...mailForm, port: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium">{t('admin.config.mail.username')}</label>
              <input className={inputClass} value={mailForm.username} onChange={(e) => setMailForm({ ...mailForm, username: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium">{t('admin.config.mail.password')}</label>
              <input
                type="password"
                className={inputClass}
                value={mailForm.password}
                onChange={(e) => setMailForm({ ...mailForm, password: e.target.value })}
                placeholder={t('admin.config.mail.password_hint')}
              />
            </div>
            <div>
              <label className="text-sm font-medium">{t('admin.config.mail.from_address')}</label>
              <input
                type="email"
                className={inputClass}
                value={mailForm.from_address}
                onChange={(e) => setMailForm({ ...mailForm, from_address: e.target.value })}
              />
            </div>
            <div>
              <label className="text-sm font-medium">{t('admin.config.mail.from_name')}</label>
              <input className={inputClass} value={mailForm.from_name} onChange={(e) => setMailForm({ ...mailForm, from_name: e.target.value })} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setMailOpen(false)} className="rounded-md border border-gray-300 px-4 py-2 text-sm dark:border-gray-600">
              {t('admin.config.cancel')}
            </button>
            <button type="submit" disabled={saving} className="rounded-md bg-primary-600 px-4 py-2 text-sm text-white disabled:opacity-60">
              {saving ? t('admin.config.saving') : t('admin.config.save')}
            </button>
          </div>
        </form>
      </Modal>

      <Modal show={stripeOpen} onClose={() => setStripeOpen(false)} title={t('admin.config.stripe.title')} maxWidth="lg">
        <form onSubmit={saveStripe} className="space-y-3">
          <div className="flex items-center gap-2">
            <input
              id="stripe-enabled"
              type="checkbox"
              checked={!!stripeForm.enabled}
              onChange={(e) => setStripeForm({ ...stripeForm, enabled: e.target.checked })}
              className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
            />
            <label htmlFor="stripe-enabled" className="text-sm font-medium">
              {t('admin.config.stripe.enabled')}
            </label>
          </div>
          <div>
            <label className="text-sm font-medium">{t('admin.config.stripe.mode')}</label>
            <select
              className={inputClass}
              value={stripeForm.mode}
              onChange={(e) => setStripeForm({ ...stripeForm, mode: e.target.value })}
            >
              <option value="test">{t('admin.config.stripe.mode_test')}</option>
              <option value="live">{t('admin.config.stripe.mode_live')}</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">{t('admin.config.stripe.public_key')}</label>
            <input
              className={inputClass}
              value={stripeForm.public_key}
              onChange={(e) => setStripeForm({ ...stripeForm, public_key: e.target.value })}
            />
          </div>
          <div>
            <label className="text-sm font-medium">{t('admin.config.stripe.secret_key')}</label>
            <input
              type="password"
              className={inputClass}
              value={stripeForm.secret_key}
              onChange={(e) => setStripeForm({ ...stripeForm, secret_key: e.target.value })}
              placeholder={t('admin.config.stripe.secret_hint')}
            />
          </div>
          <div>
            <label className="text-sm font-medium">{t('admin.config.stripe.webhook_secret')}</label>
            <input
              type="password"
              className={inputClass}
              value={stripeForm.webhook_secret}
              onChange={(e) => setStripeForm({ ...stripeForm, webhook_secret: e.target.value })}
              placeholder={t('admin.config.stripe.secret_hint')}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setStripeOpen(false)} className="rounded-md border border-gray-300 px-4 py-2 text-sm dark:border-gray-600">
              {t('admin.config.cancel')}
            </button>
            <button type="submit" disabled={saving} className="rounded-md bg-primary-600 px-4 py-2 text-sm text-white disabled:opacity-60">
              {saving ? t('admin.config.saving') : t('admin.config.save')}
            </button>
          </div>
        </form>
      </Modal>
    </AuthenticatedLayout>
  );
}

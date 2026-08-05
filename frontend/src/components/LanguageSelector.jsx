import { useState } from 'react';
import { useTranslations } from '@/context/LocaleContext';

function GlobeIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );
}

const LOCALES = [
  { code: 'en', labelKey: 'English' },
  { code: 'es', labelKey: 'Spanish' },
];

export default function LanguageSelector({ buttonClass = '' }) {
  const { locale, setLocale, t } = useTranslations();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center justify-center rounded-lg bg-white p-2.5 text-gray-800 shadow-sm transition hover:bg-gray-50 dark:border dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 dark:hover:bg-gray-600 ${buttonClass}`.trim()}
        aria-label={t('Language')}
        title={t('Language')}
      >
        <GlobeIcon />
      </button>
      {open && (
        <div className="absolute right-0 z-30 mt-2 w-40 rounded-lg border border-gray-100 bg-white py-1 shadow-xl dark:border-gray-600 dark:bg-gray-800">
          {LOCALES.map(({ code, labelKey }) => (
            <button
              key={code}
              type="button"
              onClick={() => {
                setLocale(code);
                setOpen(false);
              }}
              className={`block w-full px-4 py-2 text-left text-sm ${
                locale === code
                  ? 'bg-gray-50 font-medium text-gray-900 dark:bg-gray-700 dark:text-gray-100'
                  : 'text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {t(labelKey)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

import { useTranslations } from '@/context/LocaleContext';

export default function Pagination({ meta, onPageChange }) {
  const { t } = useTranslations();
  if (!meta || meta.last_page <= 1) return null;

  return (
    <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3 text-sm text-gray-600 dark:border-gray-700 dark:text-gray-300">
      <span>
        {t('pagination.page_of', {
          current: meta.current_page,
          last: meta.last_page,
          total: meta.total,
        })}
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={meta.current_page <= 1}
          onClick={() => onPageChange(meta.current_page - 1)}
          className="rounded border border-gray-300 px-3 py-1 disabled:opacity-40 dark:border-gray-600 dark:hover:bg-gray-700"
        >
          {t('Previous')}
        </button>
        <button
          type="button"
          disabled={meta.current_page >= meta.last_page}
          onClick={() => onPageChange(meta.current_page + 1)}
          className="rounded border border-gray-300 px-3 py-1 disabled:opacity-40 dark:border-gray-600 dark:hover:bg-gray-700"
        >
          {t('Next')}
        </button>
      </div>
    </div>
  );
}

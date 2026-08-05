export default function Modal({ show = false, onClose, title, children, maxWidth = 'md' }) {
  if (!show) return null;

  const widths = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-gray-900/50 dark:bg-black/70" onClick={onClose} />
      <div className={`relative w-full ${widths[maxWidth] || widths.md} rounded-lg bg-white shadow-xl dark:bg-gray-800 dark:ring-1 dark:ring-gray-700`}>
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{title}</h3>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
            ✕
          </button>
        </div>
        <div className="px-5 py-4 text-gray-900 dark:text-gray-100">{children}</div>
      </div>
    </div>
  );
}

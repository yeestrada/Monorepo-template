import { Link } from 'react-router-dom';
import { useTranslations } from '@/context/LocaleContext';

export default function AppLogo({
  to = '/',
  className = '',
  imgClassName = 'h-12 w-auto object-contain',
  asLink = true,
}) {
  const { t } = useTranslations();
  const image = (
    <img
      src="/images/logo.png"
      alt={t('app.name')}
      className={imgClassName}
    />
  );

  if (!asLink) {
    return <div className={className}>{image}</div>;
  }

  return (
    <Link to={to} className={`block shrink-0 ${className}`.trim()}>
      {image}
    </Link>
  );
}

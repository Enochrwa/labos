import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';

export function HomePage() {
  const { t } = useTranslation();
  return (
    <section className="space-y-4">
      <h1 className="text-3xl font-bold text-brand-900">{t('home.title')}</h1>
      <p className="max-w-2xl text-lg">{t('home.intro')}</p>
      <p className="text-brand-700">{t('app.tagline')}</p>
      <Link
        to="/status"
        className="inline-flex items-center rounded bg-brand-900 px-4 font-semibold text-white hover:bg-brand-700"
      >
        {t('home.cta')}
      </Link>
    </section>
  );
}

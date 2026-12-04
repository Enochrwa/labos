import { Link, Outlet } from 'react-router';
import { useTranslation } from 'react-i18next';
import { LanguageSwitcher } from './LanguageSwitcher';

export function Layout() {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen">
      <header className="bg-brand-900 text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="flex items-center text-xl font-bold">
            {t('app.name')}
          </Link>
          <nav className="flex items-center gap-4">
            <Link to="/" className="flex items-center underline-offset-4 hover:underline">
              {t('nav.home')}
            </Link>
            <Link to="/status" className="flex items-center underline-offset-4 hover:underline">
              {t('nav.status')}
            </Link>
            <LanguageSwitcher />
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}

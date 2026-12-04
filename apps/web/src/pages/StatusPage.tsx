import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { fetchReadiness } from '../lib/api';

export function StatusPage() {
  const { t } = useTranslation();
  const query = useQuery({ queryKey: ['health', 'ready'], queryFn: fetchReadiness, retry: false });

  return (
    <section className="space-y-4" aria-live="polite">
      <h1 className="text-2xl font-bold text-brand-900">{t('status.title')}</h1>
      {query.isPending && <p>{t('status.loading')}</p>}
      {query.isError && (
        <p role="alert" className="rounded bg-red-50 p-3 text-red-800">
          {t('status.unreachable')}
        </p>
      )}
      {query.data && (
        <div className="space-y-3">
          <p
            className={`rounded p-3 font-semibold ${query.data.status === 'ok' ? 'bg-green-50 text-green-900' : 'bg-amber-50 text-amber-900'}`}
          >
            {t(`status.overall.${query.data.status}`)}
          </p>
          <ul className="divide-y rounded border">
            {(['database', 'redis'] as const).map((name) => (
              <li key={name} className="flex justify-between p-3">
                <span>{t(`status.${name}`)}</span>
                <span data-testid={`check-${name}`}>{t(`status.${query.data.checks[name]}`)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <button
        type="button"
        onClick={() => void query.refetch()}
        className="rounded border border-brand-900 px-4 text-brand-900 hover:bg-brand-100"
      >
        {t('status.retry')}
      </button>
    </section>
  );
}

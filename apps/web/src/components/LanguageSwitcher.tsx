import { useTranslation } from 'react-i18next';
import { LOCALES } from '@labos/shared';
import { isLocale, setLocale } from '../i18n';

const LABELS: Record<(typeof LOCALES)[number], string> = {
  rw: 'Kinyarwanda',
  en: 'English',
  fr: 'Français',
};

export function LanguageSwitcher() {
  const { t, i18n } = useTranslation();
  return (
    <label className="flex items-center gap-2 text-sm">
      <span>{t('nav.language')}</span>
      <select
        className="rounded border border-white/40 bg-brand-700 px-2 text-white"
        value={i18n.language}
        onChange={(event) => {
          if (isLocale(event.target.value)) setLocale(event.target.value);
        }}
      >
        {LOCALES.map((locale) => (
          <option key={locale} value={locale}>
            {LABELS[locale]}
          </option>
        ))}
      </select>
    </label>
  );
}

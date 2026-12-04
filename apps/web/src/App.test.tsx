import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from './App';
import { renderWithProviders } from './test/render';
import { setLocale } from './i18n';

describe('App routing and i18n', () => {
  it('renders the home page', () => {
    renderWithProviders(<App />);
    expect(
      screen.getByRole('heading', { level: 1, name: /welcome to labos/i }),
    ).toBeInTheDocument();
  });

  it('renders a not found page for unknown routes', () => {
    renderWithProviders(<App />, '/does-not-exist');
    expect(screen.getByRole('heading', { name: /page not found/i })).toBeInTheDocument();
  });

  it('switches language and persists the choice', async () => {
    renderWithProviders(<App />);
    await userEvent.selectOptions(screen.getByRole('combobox'), 'rw');
    expect(
      await screen.findByRole('heading', { level: 1, name: /murakaza neza/i }),
    ).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('rw');
    expect(window.localStorage.getItem('labos.locale')).toBe('rw');
    setLocale('fr');
    expect(
      await screen.findByRole('heading', { level: 1, name: /bienvenue/i }),
    ).toBeInTheDocument();
  });
});

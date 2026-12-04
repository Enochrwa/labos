import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { StatusPage } from './StatusPage';
import { renderWithProviders } from '../test/render';

function mockFetch(body: unknown, status = 200) {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } }),
  );
}

describe('StatusPage', () => {
  it('shows a healthy system', async () => {
    mockFetch({
      status: 'ok',
      checks: { database: 'up', redis: 'skipped' },
      timestamp: new Date().toISOString(),
    });
    renderWithProviders(<StatusPage />);
    expect(await screen.findByText(/all systems are running/i)).toBeInTheDocument();
    expect(screen.getByTestId('check-database')).toHaveTextContent('Running');
    expect(screen.getByTestId('check-redis')).toHaveTextContent('Not configured');
  });

  it('shows a degraded system when the API answers 503', async () => {
    mockFetch(
      {
        status: 'degraded',
        checks: { database: 'down', redis: 'up' },
        timestamp: new Date().toISOString(),
      },
      503,
    );
    renderWithProviders(<StatusPage />);
    expect(await screen.findByText(/some services are not available/i)).toBeInTheDocument();
    expect(screen.getByTestId('check-database')).toHaveTextContent('Not available');
  });

  it('shows an offline message when the server cannot be reached', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'));
    renderWithProviders(<StatusPage />);
    expect(await screen.findByRole('alert')).toHaveTextContent(/cannot reach the server/i);
  });
});

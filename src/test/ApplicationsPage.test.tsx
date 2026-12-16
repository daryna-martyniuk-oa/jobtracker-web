import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getApplications } from '../api/applications';
import type { ApiError } from '../api/client';
import { ApplicationsPage } from '../pages/ApplicationsPage';
import { usePinnedStore } from '../state/usePinnedStore';
import { applicationFixture } from './fixtures';
import { createTestQueryClient } from './testUtils';

vi.mock('../api/applications', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../api/applications')>();
  return { ...actual, getApplications: vi.fn() };
});

function renderPage(initialEntry = '/applications') {
  const queryClient = createTestQueryClient();
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/applications" element={<ApplicationsPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('ApplicationsPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    usePinnedStore.setState({ pinnedIds: [] });
  });

  it('shows loading and then the fetched application cards', async () => {
    let resolveApplications!: (value: ReturnType<typeof applicationFixture>[]) => void;
    vi.mocked(getApplications).mockReturnValue(
      new Promise((resolve) => {
        resolveApplications = resolve;
      }),
    );
    renderPage();

    expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true');
    resolveApplications([applicationFixture()]);

    expect(await screen.findByRole('link', { name: 'Senior Frontend Engineer' })).toBeVisible();
    expect(screen.getByText('Acme')).toBeInTheDocument();
  });

  it('offers retry after a failed request and reloads the list', async () => {
    const user = userEvent.setup();
    const apiError: ApiError = {
      name: 'ApiError',
      message: 'Network unavailable',
      status: 503,
      fieldErrors: {},
    };
    vi.mocked(getApplications)
      .mockRejectedValueOnce(apiError)
      .mockResolvedValueOnce([applicationFixture()]);
    renderPage();

    const retry = await screen.findByRole('button', { name: 'Спробувати ще раз' });
    await user.click(retry);

    expect(await screen.findByRole('link', { name: 'Senior Frontend Engineer' })).toBeVisible();
    expect(getApplications).toHaveBeenCalledTimes(2);
  });

  it('filters by search and pins a card in Zustand', async () => {
    const user = userEvent.setup();
    vi.mocked(getApplications).mockResolvedValue([
      applicationFixture(),
      applicationFixture({
        id: 'application-2',
        title: 'Backend Engineer',
        companyName: 'Globex',
      }),
    ]);
    renderPage();

    const frontendLink = await screen.findByRole('link', { name: 'Senior Frontend Engineer' });
    expect(screen.getByRole('link', { name: 'Backend Engineer' })).toBeInTheDocument();

    const search = screen.getByRole('searchbox', { name: 'Пошук' });
    await user.type(search, 'Frontend');
    expect(screen.getByRole('link', { name: 'Senior Frontend Engineer' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Backend Engineer' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Закріпити/ }));
    expect(screen.getByRole('button', { name: /Закріплено/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await user.clear(search);
    await user.click(screen.getByRole('checkbox', { name: 'Лише закріплені' }));

    expect(frontendLink).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Backend Engineer' })).not.toBeInTheDocument();
    await waitFor(() => expect(usePinnedStore.getState().pinnedIds).toContain('application-1'));
  });
});

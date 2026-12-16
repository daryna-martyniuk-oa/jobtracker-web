import type { ReactElement } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';

export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  });
}

export function renderWithQueryClient(element: ReactElement) {
  const queryClient = createTestQueryClient();
  const result = render(<QueryClientProvider client={queryClient}>{element}</QueryClientProvider>);
  return { ...result, queryClient };
}

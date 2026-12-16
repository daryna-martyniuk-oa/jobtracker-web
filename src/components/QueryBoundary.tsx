import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import type { ApiError } from '../api/client';
import { ErrorState } from './states/ErrorState';
import { LoadingState } from './states/LoadingState';

type Props<T> = {
  query: UseQueryResult<T, ApiError>;
  children: (data: T) => ReactNode;
};

// Єдине місце, де запит перетворюється на стани «завантаження», «помилка» і «дані»
export function QueryBoundary<T>({ query, children }: Props<T>) {
  if (query.isPending) {
    return <LoadingState />;
  }

  if (query.isError) {
    return <ErrorState error={query.error} onRetry={() => void query.refetch()} />;
  }

  return <>{children(query.data)}</>;
}

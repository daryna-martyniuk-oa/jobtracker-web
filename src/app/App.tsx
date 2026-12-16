import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Route, Routes } from 'react-router';
import { ApiError } from '../api/client';
import { ApplicationDetailsPage } from '../pages/ApplicationDetailsPage';
import { ApplicationFormPage } from '../pages/ApplicationFormPage';
import { ApplicationsPage } from '../pages/ApplicationsPage';
import { CompaniesPage } from '../pages/CompaniesPage';
import { HomePage } from '../pages/HomePage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { Layout } from './Layout';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Помилки 4xx повторювати немає сенсу, мережеві збої пробуємо ще раз
      retry: (failureCount, error) =>
        !(error instanceof ApiError && error.status >= 400 && error.status < 500) &&
        failureCount < 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="applications" element={<ApplicationsPage />} />
            <Route path="applications/new" element={<ApplicationFormPage />} />
            <Route path="applications/:id" element={<ApplicationDetailsPage />} />
            <Route path="applications/:id/edit" element={<ApplicationFormPage />} />
            <Route path="companies" element={<CompaniesPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

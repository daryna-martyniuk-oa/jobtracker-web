import { useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import { ToastRegion } from '../components/ToastRegion';
import { usePinnedStore } from '../state/usePinnedStore';
import { useUiStore } from '../state/useUiStore';

export function Layout() {
  const theme = useUiStore((state) => state.theme);
  const toggleTheme = useUiStore((state) => state.toggleTheme);
  const pinnedCount = usePinnedStore((state) => state.pinnedIds.length);
  const location = useLocation();
  const isPinnedPage =
    location.pathname === '/applications' &&
    new URLSearchParams(location.search).get('pinned') === '1';
  const isApplicationsPage = location.pathname.startsWith('/applications') && !isPinnedPage;
  const isCompaniesPage = location.pathname.startsWith('/companies');

  // Ефект синхронізує тему зі сторінкою
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <>
      <a className="skip-link" href="#main">
        Перейти до вмісту
      </a>
      <header className="site-header">
        <div className="container site-header__inner">
          <div className="site-header__main">
            <Link className="brand" to="/">
              <img src="/favicon.svg" alt="" className="brand__logo" width="28" height="28" />
              JobTracker
            </Link>
            <nav className="site-nav" aria-label="Основна навігація">
              <Link
                className={`site-nav__link${location.pathname === '/' ? ' active' : ''}`}
                aria-current={location.pathname === '/' ? 'page' : undefined}
                to="/"
              >
                Головна
              </Link>
              <Link
                className={`site-nav__link${isApplicationsPage ? ' active' : ''}`}
                aria-current={isApplicationsPage ? 'page' : undefined}
                to="/applications"
              >
                Мої відгуки
              </Link>
              <Link
                className={`site-nav__link${isCompaniesPage ? ' active' : ''}`}
                aria-current={isCompaniesPage ? 'page' : undefined}
                to="/companies"
              >
                Компанії
              </Link>
              <Link
                className={`site-nav__link${isPinnedPage ? ' active' : ''}`}
                aria-current={isPinnedPage ? 'page' : undefined}
                to="/applications?pinned=1"
              >
                Закріплені<span className="site-nav__pinned-count">: {pinnedCount}</span>
              </Link>
            </nav>
          </div>
          <div className="site-header__actions">
            <Link className="button site-header__add" to="/applications/new">
              <span aria-hidden="true">+</span>
              <span className="site-header__add-full">Додати відгук</span>
              <span className="site-header__add-short">Додати</span>
            </Link>
            <button
              type="button"
              className="button button--ghost site-header__theme"
              aria-label={theme === 'dark' ? 'Світла тема' : 'Темна тема'}
              onClick={toggleTheme}
            >
              <span className="site-header__theme-full">
                {theme === 'dark' ? 'Світла тема' : 'Темна тема'}
              </span>
              <span className="site-header__theme-short">
                {theme === 'dark' ? 'Світла' : 'Темна'}
              </span>
            </button>
          </div>
        </div>
      </header>
      <main id="main">
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="container">JobTracker · мої відгуки на вакансії й стажування</div>
      </footer>
      <ToastRegion />
    </>
  );
}

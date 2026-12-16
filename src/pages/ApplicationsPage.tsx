import { useCallback, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ApplicationList } from '../components/ApplicationList';
import { FiltersBar } from '../components/FiltersBar';
import { QueryBoundary } from '../components/QueryBoundary';
import { useApplicationsQuery } from '../hooks/queries';
import { usePinned } from '../hooks/usePinned';
import { filterApplications, readFilters, type Filters } from '../utils/filters';

export function ApplicationsPage() {
  const query = useApplicationsQuery();
  const { pinnedIds, toggle } = usePinned();
  const [params, setParams] = useSearchParams();
  const filters = readFilters(params);

  const handleChange = useCallback(
    (name: keyof Filters, value: string) => {
      const next = new URLSearchParams(params);

      if (value === '') {
        next.delete(name);
      } else {
        next.set(name, value);
      }

      // replace: історія браузера не засмічується кожною літерою пошуку
      setParams(next, { replace: true });
    },
    [params, setParams],
  );

  const visible = useMemo(
    () => filterApplications(query.data ?? [], filters, pinnedIds),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [query.data, filters.q, filters.status, filters.work, filters.type, filters.pinned, pinnedIds],
  );

  return (
    <section className="section">
      <div className="container">
        <div className="section__header">
          <h1>Мої відгуки</h1>
          <Link className="button" to="/applications/new">
            Додати відгук
          </Link>
        </div>

        <FiltersBar filters={filters} onChange={handleChange} />

        <QueryBoundary query={query}>
          {(data) =>
            data.length === 0 ? (
              <div className="state">
                <h3>Поки що немає відгуків</h3>
                <p>Відгуки з'являться тут, щойно ти додаси перший.</p>
                <Link className="button" to="/applications/new">
                  Додати відгук
                </Link>
              </div>
            ) : (
              <>
                <p role="status" className="field__hint">
                  Показано {visible.length} з {data.length}
                </p>
                <ApplicationList
                  applications={visible}
                  query={filters.q}
                  pinnedIds={pinnedIds}
                  onTogglePin={toggle}
                />
              </>
            )
          }
        </QueryBoundary>
      </div>
    </section>
  );
}

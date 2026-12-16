import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { ApplicationList } from '../components/ApplicationList';
import { JobyCard } from '../components/JobyCard';
import { QueryBoundary } from '../components/QueryBoundary';
import { useApplicationsQuery } from '../hooks/queries';
import { usePinned } from '../hooks/usePinned';
import { STATUSES, STATUS_LABELS } from '../types/lookups';
import { getJobyInsight } from '../utils/joby';

export function HomePage() {
  const query = useApplicationsQuery();
  const { pinnedIds, toggle } = usePinned();
  const [text, setText] = useState('');
  const navigate = useNavigate();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = text.trim();
    navigate(trimmed === '' ? '/applications' : `/applications?q=${encodeURIComponent(trimmed)}`);
  }

  const applications = query.data ?? [];
  const insight = getJobyInsight(applications);
  const interviews = applications.filter((item) => item.status === 'Interview').length;
  const offers = applications.filter((item) => item.status === 'Offer').length;

  return (
    <>
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__content">
            <p className="hero__eyebrow">Усі твої відгуки в одному місці</p>
            <h1>Знайди роботу мрії — легко!</h1>
            <p className="hero__lead">
              Усі твої відгуки, статуси й нотатки в одному місці. Знайди потрібний за посадою,
              компанією чи скілом.
            </p>
            <form className="search-form" role="search" onSubmit={handleSubmit}>
              <label className="visually-hidden" htmlFor="home-search">
                Пошук по моїх відгуках
              </label>
              <input
                id="home-search"
                className="input"
                type="search"
                placeholder="Посада, компанія чи скіл"
                value={text}
                onChange={(event) => setText(event.target.value)}
              />
              <button type="submit" className="button">
                Шукати
              </button>
            </form>
            <p className="hero__stats" role="status">
              {query.isSuccess
                ? `Відгуків: ${applications.length} · співбесід: ${interviews} · офферів: ${offers}`
                : 'Рахуємо твої відгуки…'}
            </p>
          </div>
          <div className="hero__visual">
            <JobyCard
              message={insight.message}
              linkHref={insight.href}
              linkLabel={insight.linkLabel}
            />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section__header">
            <h2>За статусом</h2>
          </div>
          <ul className="tag-list">
            {STATUSES.map((status) => (
              <li key={status}>
                <Link className="chip" to={`/applications?status=${status}`}>
                  {STATUS_LABELS[status]}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section__header">
            <h2>Останні відгуки</h2>
            <Link to="/applications">Усі відгуки</Link>
          </div>
          <QueryBoundary query={query}>
            {(data) =>
              data.length === 0 ? (
                <div className="state">
                  <h3>Поки що немає відгуків</h3>
                  <p>Додай перший відгук, і він з'явиться тут.</p>
                  <Link className="button" to="/applications/new">
                    Додати відгук
                  </Link>
                </div>
              ) : (
                <ApplicationList
                  applications={data.slice(0, 3)}
                  query=""
                  pinnedIds={pinnedIds}
                  onTogglePin={toggle}
                />
              )
            }
          </QueryBoundary>
        </div>
      </section>
    </>
  );
}

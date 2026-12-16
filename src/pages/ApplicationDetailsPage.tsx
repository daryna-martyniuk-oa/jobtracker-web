import { Link, useParams } from 'react-router';
import { ApplicationDetailsContent } from '../components/details/ApplicationDetailsContent';
import { QueryBoundary } from '../components/QueryBoundary';
import { useApplicationQuery } from '../hooks/queries';

export function ApplicationDetailsPage() {
  const { id = '' } = useParams<{ id: string }>();
  const query = useApplicationQuery(id);

  return (
    <section className="section">
      <div className="container">
        {query.isError && query.error.status === 404 ? (
          <div className="state">
            <h1>Відгук не знайдено</h1>
            <Link className="button" to="/applications">
              До списку відгуків
            </Link>
          </div>
        ) : (
          <QueryBoundary query={query}>
            {(application) => <ApplicationDetailsContent application={application} />}
          </QueryBoundary>
        )}
      </div>
    </section>
  );
}

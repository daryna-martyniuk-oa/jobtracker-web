import { Link, useNavigate, useParams } from 'react-router';
import { ApplicationForm } from '../components/ApplicationForm';
import { QueryBoundary } from '../components/QueryBoundary';
import { useApplicationQuery } from '../hooks/queries';

function CreateApplication() {
  const navigate = useNavigate();

  return <ApplicationForm onSaved={(id) => navigate(`/applications/${id}`)} />;
}

function EditApplication({ id }: { id: string }) {
  const navigate = useNavigate();
  const query = useApplicationQuery(id);

  return (
    <QueryBoundary query={query}>
      {(application) => (
        <ApplicationForm
          application={application}
          onSaved={() => navigate(`/applications/${id}`)}
        />
      )}
    </QueryBoundary>
  );
}

export function ApplicationFormPage() {
  const { id } = useParams<{ id: string }>();

  return (
    <section className="section">
      <div className="container container--narrow">
        <p>
          <Link to={id ? `/applications/${id}` : '/applications'}>← Назад</Link>
        </p>
        <h1>{id ? 'Редагувати відгук' : 'Новий відгук'}</h1>
        {id ? <EditApplication id={id} /> : <CreateApplication />}
      </div>
    </section>
  );
}

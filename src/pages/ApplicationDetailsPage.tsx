import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { toApiError } from '../api/client';
import type { Application } from '../api/schemas';
import { CompanyAvatar } from '../components/CompanyAvatar';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { DocumentsPanel } from '../components/DocumentsPanel';
import { QueryBoundary } from '../components/QueryBoundary';
import { StatusBadge } from '../components/StatusBadge';
import { StatusChangeForm } from '../components/StatusChangeForm';
import { Tabs } from '../components/Tabs';
import { useDeleteApplication } from '../hooks/mutations';
import { useApplicationQuery } from '../hooks/queries';
import { useUiStore } from '../state/useUiStore';
import { EMPLOYMENT_TYPE_LABELS, STATUS_LABELS, WORK_FORMAT_LABELS } from '../types/lookups';
import { formatDate } from '../utils/dates';

function Overview({ application }: { application: Application }) {
  return (
    <div className="application-overview">
      {application.description && (
        <section className="detail-note" aria-labelledby="detail-note-title">
          <h2 id="detail-note-title">Опис і нотатки</h2>
          <p>{application.description}</p>
        </section>
      )}
      {application.skills.length > 0 && (
        <section className="detail-skills" aria-labelledby="detail-skills-title">
          <h2 id="detail-skills-title">Навички</h2>
          <ul className="tag-list" aria-label="Навички">
            {application.skills.map((skill) => (
              <li key={skill.id} className="tag">
                {skill.name}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function ApplicationMetadata({ application }: { application: Application }) {
  const { attributes } = application;
  const salary =
    attributes.salaryMin === null && attributes.salaryMax === null
      ? '—'
      : `${attributes.salaryMin ?? '—'}${
          attributes.salaryMax !== null ? ` – ${attributes.salaryMax}` : ''
        }${attributes.currency ? ` ${attributes.currency}` : ''}`;

  return (
    <section className="detail-meta" aria-label="Основна інформація про відгук">
      <dl className="detail-list detail-list--primary">
        <div className="detail-list__item">
          <dt>Дата відгуку</dt>
          <dd>{formatDate(application.appliedAt)}</dd>
        </div>
        <div className="detail-list__item">
          <dt>Формат роботи</dt>
          <dd>{application.workFormat ? WORK_FORMAT_LABELS[application.workFormat] : '—'}</dd>
        </div>
        <div className="detail-list__item">
          <dt>Тип зайнятості</dt>
          <dd>
            {application.employmentType ? EMPLOYMENT_TYPE_LABELS[application.employmentType] : '—'}
          </dd>
        </div>
        <div className="detail-list__item">
          <dt>Зарплата</dt>
          <dd>{salary}</dd>
        </div>
      </dl>
      <dl className="detail-list detail-list--secondary">
        <div className="detail-list__item">
          <dt>Пріоритет</dt>
          <dd>{attributes.priority === null ? '—' : `${attributes.priority} з 5`}</dd>
        </div>
        <div className="detail-list__item">
          <dt>Дедлайн</dt>
          <dd>{attributes.responseDeadline ? formatDate(attributes.responseDeadline) : '—'}</dd>
        </div>
        <div className="detail-list__item">
          <dt>Місце</dt>
          <dd>{attributes.location ?? '—'}</dd>
        </div>
        <div className="detail-list__item">
          <dt>Джерело</dt>
          <dd>{attributes.source ?? '—'}</dd>
        </div>
        <div className="detail-list__item">
          <dt>Вакансія</dt>
          <dd>
            {attributes.vacancyUrl ? (
              <a href={attributes.vacancyUrl} target="_blank" rel="noreferrer noopener">
                Відкрити вакансію
              </a>
            ) : (
              '—'
            )}
          </dd>
        </div>
      </dl>
    </section>
  );
}

function History({ application }: { application: Application }) {
  if (application.statusHistory.length === 0) {
    return <p>Історії поки немає.</p>;
  }

  return (
    <ol className="timeline">
      {application.statusHistory.map((entry) => (
        <li key={entry.id}>
          <div className="timeline__heading">
            <strong>{STATUS_LABELS[entry.status]}</strong>
            <time className="field__hint" dateTime={entry.changedAt}>
              {formatDate(entry.changedAt)}
            </time>
          </div>
          {entry.comment && <p className="timeline__comment">{entry.comment}</p>}
        </li>
      ))}
    </ol>
  );
}

function Details({ application }: { application: Application }) {
  const navigate = useNavigate();
  const deleteApplication = useDeleteApplication();
  const pushToast = useUiStore((state) => state.pushToast);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const company = application.companyName ?? 'Без компанії';

  async function handleDelete() {
    setConfirmOpen(false);

    try {
      await deleteApplication.mutateAsync(application.id);
      pushToast('success', 'Відгук видалено');
      navigate('/applications');
    } catch (caught) {
      pushToast('error', toApiError(caught).message);
    }
  }

  return (
    <>
      <nav className="breadcrumbs" aria-label="Хлібні крихти">
        <ol>
          <li>
            <Link to="/">Головна</Link>
          </li>
          <li>
            <Link to="/applications">Мої відгуки</Link>
          </li>
          <li aria-current="page">{application.title}</li>
        </ol>
      </nav>
      <header className="application-detail__header">
        <div className="application-detail__identity">
          <CompanyAvatar name={company} size="lg" />
          <div className="application-detail__title">
            <h1>{application.title}</h1>
            <div className="application-detail__company">
              <p className="job-card__company">{company}</p>
              <StatusBadge status={application.status} />
            </div>
          </div>
        </div>
        <div className="detail-actions">
          <Link className="button button--ghost" to={`/applications/${application.id}/edit`}>
            Редагувати
          </Link>
          <button
            type="button"
            className="button button--danger"
            onClick={() => setConfirmOpen(true)}
          >
            Видалити
          </button>
        </div>
      </header>

      <div className="detail-layout">
        <div className="application-detail__main panel">
          <ApplicationMetadata application={application} />
          <Tabs defaultValue="overview">
            <Tabs.List label="Розділи відгуку">
              <Tabs.Tab value="overview">Огляд</Tabs.Tab>
              <Tabs.Tab value="documents">Документи ({application.documents.length})</Tabs.Tab>
              <Tabs.Tab value="history">Історія</Tabs.Tab>
            </Tabs.List>
            <Tabs.Panel value="overview">
              <Overview application={application} />
            </Tabs.Panel>
            <Tabs.Panel value="documents">
              <DocumentsPanel applicationId={application.id} documents={application.documents} />
            </Tabs.Panel>
            <Tabs.Panel value="history">
              <h2 className="panel__title">Історія статусів</h2>
              <History application={application} />
            </Tabs.Panel>
          </Tabs>
        </div>

        <aside className="panel status-panel" aria-labelledby="status-title">
          <h2 id="status-title">Змінити статус</h2>
          <StatusChangeForm key={application.status} application={application} />
        </aside>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Видалити відгук?"
        message="Відгук, його документи й історія статусів буде видалено без можливості відновлення."
        confirmLabel="Видалити"
        onConfirm={() => void handleDelete()}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}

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
            {(application) => <Details application={application} />}
          </QueryBoundary>
        )}
      </div>
    </section>
  );
}

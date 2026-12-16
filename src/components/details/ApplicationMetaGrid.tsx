import type { Application } from '../../api/schemas';
import { EMPLOYMENT_TYPE_LABELS, WORK_FORMAT_LABELS } from '../../types/lookups';
import { formatDate } from '../../utils/dates';

export function ApplicationMetaGrid({ application }: { application: Application }) {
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

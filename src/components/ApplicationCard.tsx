import { memo } from 'react';
import { Link } from 'react-router';
import type { Application } from '../api/schemas';
import { EMPLOYMENT_TYPE_LABELS, WORK_FORMAT_LABELS } from '../types/lookups';
import { formatDate } from '../utils/dates';
import { CompanyAvatar } from './CompanyAvatar';
import { SearchHighlight } from './SearchHighlight';
import { StatusBadge } from './StatusBadge';
import { splitByQuery } from '../utils/highlight';

type Props = {
  application: Application;
  query: string;
  isPinned: boolean;
  onTogglePin: (id: string) => void;
};

function sameHighlight(text: string, previousQuery: string, nextQuery: string): boolean {
  const previous = splitByQuery(text, previousQuery);
  const next = splitByQuery(text, nextQuery);

  return (
    previous.length === next.length &&
    previous.every(
      (part, index) => part.text === next[index].text && part.isMatch === next[index].isMatch,
    )
  );
}

function areCardPropsEqual(previous: Props, next: Props): boolean {
  return (
    previous.application === next.application &&
    previous.isPinned === next.isPinned &&
    previous.onTogglePin === next.onTogglePin &&
    sameHighlight(previous.application.title, previous.query, next.query) &&
    sameHighlight(previous.application.companyName ?? 'Без компанії', previous.query, next.query)
  );
}

// memo: картка перемальовується лише коли змінилися її власні пропси
export const ApplicationCard = memo(function ApplicationCard({
  application,
  query,
  isPinned,
  onTogglePin,
}: Props) {
  const { id, title, companyName, status, appliedAt, workFormat, employmentType, skills } =
    application;
  const company = companyName ?? 'Без компанії';
  const { location, salaryMin, salaryMax, currency } = application.attributes;
  const salary =
    salaryMin === null && salaryMax === null
      ? null
      : `${salaryMin ?? '—'}${salaryMax !== null ? ` – ${salaryMax}` : ''}${
          currency ? ` ${currency}` : ''
        }`;

  return (
    <article className="job-card">
      <CompanyAvatar name={company} />
      <div className="job-card__main">
        <h3 className="job-card__title">
          <Link to={`/applications/${id}`}>
            <SearchHighlight text={title} query={query} />
          </Link>
        </h3>
        <p className="job-card__company">
          <SearchHighlight text={company} query={query} />
          <span aria-hidden="true"> · </span>
          <time dateTime={appliedAt}>{formatDate(appliedAt)}</time>
        </p>
        {(workFormat || employmentType) && (
          <ul className="job-card__tags" aria-label="Формат і зайнятість">
            {workFormat && <li className="tag tag--accent">{WORK_FORMAT_LABELS[workFormat]}</li>}
            {employmentType && (
              <li className="tag tag--accent">{EMPLOYMENT_TYPE_LABELS[employmentType]}</li>
            )}
          </ul>
        )}
        {(location || salary) && (
          <p className="job-card__facts">
            {location && <span>{location}</span>}
            {location && salary && <span aria-hidden="true">·</span>}
            {salary && <span className="job-card__salary">{salary}</span>}
          </p>
        )}
        {application.description && (
          <p className="job-card__description">{application.description}</p>
        )}
        {skills.length > 0 && (
          <ul className="tag-list job-card__skills" aria-label="Навички">
            {skills.map((skill) => (
              <li key={skill.id} className="tag">
                {skill.name}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="job-card__actions">
        <StatusBadge status={status} />
        <button
          type="button"
          className="button button--ghost job-card__pin"
          aria-pressed={isPinned}
          onClick={() => onTogglePin(id)}
        >
          <span aria-hidden="true">{isPinned ? '★' : '☆'}</span>
          {isPinned ? 'Закріплено' : 'Закріпити'}
        </button>
      </div>
    </article>
  );
}, areCardPropsEqual);

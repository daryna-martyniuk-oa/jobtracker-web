import { Link } from 'react-router';
import type { Application } from '../../api/schemas';
import { CompanyAvatar } from '../CompanyAvatar';
import { StatusBadge } from '../StatusBadge';

type Props = {
  application: Application;
  onDelete: () => void;
};

export function ApplicationHeader({ application, onDelete }: Props) {
  const company = application.companyName ?? 'Без компанії';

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
          <button type="button" className="button button--danger" onClick={onDelete}>
            Видалити
          </button>
        </div>
      </header>
    </>
  );
}

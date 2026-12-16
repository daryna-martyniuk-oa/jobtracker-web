import { Link } from 'react-router';

type Props = {
  message: string;
  linkHref?: string;
  linkLabel?: string;
};

export function JobyCard({ message, linkHref, linkLabel }: Props) {
  return (
    <aside className="joby-card" aria-label="Помічник Joby">
      <div className="joby-card__top">
        <div className="joby-card__identity">
          <span className="joby-card__avatar" aria-hidden="true">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 8V4H8" />
              <rect width="16" height="12" x="4" y="8" rx="2" />
              <path d="M2 14h2" />
              <path d="M20 14h2" />
              <path d="M9 12v1.5" />
              <path d="M15 12v1.5" />
              <path d="M10 17q2 1.5 4 0" />
            </svg>
          </span>
          <span>
            <strong>Joby</strong>
            <span className="joby-card__role">Твій помічник</span>
          </span>
        </div>
        <span className="joby-card__status">Підказка дня</span>
      </div>
      <p className="joby-card__message">{message}</p>
      {linkHref && linkLabel && (
        <Link className="joby-card__link" to={linkHref}>
          <span>{linkLabel}</span>
          <span aria-hidden="true">→</span>
        </Link>
      )}
    </aside>
  );
}

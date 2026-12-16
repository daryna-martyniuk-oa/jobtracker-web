import { documentUrl } from '../api/applications';
import type { ApplicationDocument } from '../api/schemas';
import { formatDate } from '../utils/dates';
import { formatBytes } from '../utils/format';

type Props = {
  applicationId: string;
  documents: readonly ApplicationDocument[];
  disabled: boolean;
  onDelete: (document: ApplicationDocument) => void;
};

export function DocumentsList({ applicationId, documents, disabled, onDelete }: Props) {
  if (documents.length === 0) {
    return <p>Документів поки немає.</p>;
  }

  return (
    <ul className="doc-list">
      {documents.map((document) => {
        const downloadUrl = documentUrl(applicationId, document.id);
        return (
          <li key={document.id} className="doc-list__item">
            <div className="doc-list__file">
              <svg className="doc-list__icon" aria-hidden="true" viewBox="0 0 24 24" fill="none">
                <path
                  d="M7 3.75h6.5L19 9.25v10A1.75 1.75 0 0 1 17.25 21h-10A1.75 1.75 0 0 1 5.5 19.25v-13.75A1.75 1.75 0 0 1 7.25 3.75Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M13 4v5.5h5.5M8.5 14h7m-7 3h7"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
              <div className="doc-list__details">
                {downloadUrl ? (
                  <a href={downloadUrl} download={document.originalName}>
                    {document.originalName}
                  </a>
                ) : (
                  <span className="doc-list__name">{document.originalName}</span>
                )}
                <p className="field__hint">
                  {formatBytes(document.sizeBytes)} · {formatDate(document.uploadedAt)}
                </p>
              </div>
            </div>
            <button
              type="button"
              className="button button--danger"
              disabled={disabled}
              onClick={() => onDelete(document)}
              aria-label={`Видалити файл ${document.originalName}`}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4.75 7h14.5m-9.5 0V4.75h4.5V7m-7.5 0 .75 12.25h9L17.25 7M10 10.5v5.75m4-5.75v5.75"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Видалити
            </button>
          </li>
        );
      })}
    </ul>
  );
}

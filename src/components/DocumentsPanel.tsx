import { useRef, type ChangeEvent } from 'react';
import { documentUrl } from '../api/applications';
import { toApiError, type ApiError } from '../api/client';
import type { ApplicationDocument } from '../api/schemas';
import { useDeleteDocument, useUploadDocument } from '../hooks/mutations';
import { useUiStore } from '../state/useUiStore';
import { formatDate } from '../utils/dates';
import { formatBytes } from '../utils/format';

type Props = {
  applicationId: string;
  documents: readonly ApplicationDocument[];
};

function describeUploadError(error: ApiError): string {
  if (error.status === 409) {
    return 'Такий файл уже прикріплено до цього відгуку';
  }

  const details = Object.values(error.fieldErrors).flat().join(' ');
  return details === '' ? error.message : details;
}

export function DocumentsPanel({ applicationId, documents }: Props) {
  const upload = useUploadDocument(applicationId);
  const remove = useDeleteDocument(applicationId);
  const pushToast = useUiStore((state) => state.pushToast);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    try {
      await upload.mutateAsync(file);
      pushToast('success', `Файл «${file.name}» завантажено`);
    } catch (caught) {
      pushToast('error', describeUploadError(toApiError(caught)));
    } finally {
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  }

  async function handleDelete(document: ApplicationDocument) {
    try {
      await remove.mutateAsync(document.id);
      pushToast('success', `Файл «${document.originalName}» видалено`);
    } catch (caught) {
      pushToast('error', toApiError(caught).message);
    }
  }

  return (
    <div>
      {documents.length === 0 ? (
        <p>Документів поки немає.</p>
      ) : (
        <ul className="doc-list">
          {documents.map((document) => (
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
                  <a
                    href={documentUrl(applicationId, document.id)}
                    download={document.originalName}
                  >
                    {document.originalName}
                  </a>
                  <p className="field__hint">
                    {formatBytes(document.sizeBytes)} · {formatDate(document.uploadedAt)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="button button--danger"
                disabled={remove.isPending}
                onClick={() => void handleDelete(document)}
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
          ))}
        </ul>
      )}
      <div className="field upload">
        <label className="field__label" htmlFor="document-upload">
          Додати документ
        </label>
        <input
          ref={inputRef}
          id="document-upload"
          className="input"
          type="file"
          accept=".pdf,.png,.jpg,.jpeg,.docx,.txt"
          disabled={upload.isPending}
          onChange={(event) => void handleChange(event)}
        />
        <p className="field__hint">PDF, PNG, JPG, DOCX або TXT, до 10 МБ.</p>
      </div>
    </div>
  );
}

import { useRef, type ChangeEvent } from 'react';
import { isFallbackActive, toApiError, type ApiError } from '../api/client';
import type { ApplicationDocument } from '../api/schemas';
import { useDeleteDocument, useUploadDocument } from '../hooks/mutations';
import { useUiStore } from '../state/useUiStore';
import { DocumentsList } from './DocumentsList';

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
      <DocumentsList
        applicationId={applicationId}
        documents={documents}
        disabled={remove.isPending}
        onDelete={(document) => void handleDelete(document)}
      />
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
        <p className="field__hint">
          {isFallbackActive()
            ? 'У демо-режимі в цьому браузері зберігаються лише метадані файлу.'
            : 'PDF, PNG, JPG, DOCX або TXT, до 10 МБ.'}
        </p>
      </div>
    </div>
  );
}

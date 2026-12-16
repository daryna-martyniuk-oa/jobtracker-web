import { useState, type FormEvent } from 'react';
import type { Application } from '../api/schemas';
import { toApiError } from '../api/client';
import { useChangeStatus } from '../hooks/mutations';
import { useUiStore } from '../state/useUiStore';
import { STATUSES, STATUS_LABELS, isOneOf } from '../types/lookups';

export function StatusChangeForm({ application }: { application: Application }) {
  const changeStatus = useChangeStatus(application.id);
  const pushToast = useUiStore((state) => state.pushToast);
  const [status, setStatus] = useState(application.status);
  const [comment, setComment] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      await changeStatus.mutateAsync({
        status,
        comment: comment.trim() === '' ? null : comment.trim(),
      });
      pushToast('success', 'Статус оновлено');
      setComment('');
    } catch (caught) {
      pushToast('error', toApiError(caught).message);
    }
  }

  return (
    <form
      className="form"
      onSubmit={(event) => void handleSubmit(event)}
      aria-label="Зміна статусу"
    >
      <div className="field">
        <label className="field__label" htmlFor="status-select">
          Новий статус
        </label>
        <select
          id="status-select"
          className="select"
          value={status}
          onChange={(event) => {
            if (isOneOf(STATUSES, event.target.value)) {
              setStatus(event.target.value);
            }
          }}
        >
          {STATUSES.map((item) => (
            <option key={item} value={item}>
              {STATUS_LABELS[item]}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label className="field__label" htmlFor="status-comment">
          Коментар
        </label>
        <input
          id="status-comment"
          className="input"
          maxLength={500}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
        />
      </div>
      <button type="submit" className="button" disabled={changeStatus.isPending}>
        Оновити статус
      </button>
    </form>
  );
}

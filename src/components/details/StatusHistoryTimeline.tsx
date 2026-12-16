import type { Application } from '../../api/schemas';
import { STATUS_LABELS } from '../../types/lookups';
import { formatDate } from '../../utils/dates';

export function StatusHistoryTimeline({ application }: { application: Application }) {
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

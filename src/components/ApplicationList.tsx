import type { Application } from '../api/schemas';
import { ApplicationCard } from './ApplicationCard';
import { DevProfiler } from './DevProfiler';

type Props = {
  applications: readonly Application[];
  query: string;
  pinnedIds: readonly string[];
  onTogglePin: (id: string) => void;
};

export function ApplicationList({ applications, query, pinnedIds, onTogglePin }: Props) {
  if (applications.length === 0) {
    return (
      <div className="state">
        <h3>Нічого не знайдено</h3>
        <p>Спробуй змінити запит або фільтри.</p>
      </div>
    );
  }

  return (
    <DevProfiler id="ApplicationList">
      <ul className="card-list">
        {applications.map((application) => (
          <li key={application.id}>
            <ApplicationCard
              application={application}
              query={query}
              isPinned={pinnedIds.includes(application.id)}
              onTogglePin={onTogglePin}
            />
          </li>
        ))}
      </ul>
    </DevProfiler>
  );
}

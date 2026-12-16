import { memo } from 'react';
import { STATUS_LABELS, type ApplicationStatus } from '../types/lookups';

export const StatusBadge = memo(function StatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <span className="badge" data-status={status}>
      {STATUS_LABELS[status]}
    </span>
  );
});

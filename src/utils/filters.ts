import type { Application } from '../api/schemas';
import {
  EMPLOYMENT_TYPES,
  STATUSES,
  WORK_FORMATS,
  isOneOf,
  type ApplicationStatus,
  type EmploymentType,
  type WorkFormat,
} from '../types/lookups';

export type Filters = {
  q: string;
  status: ApplicationStatus | null;
  work: WorkFormat | null;
  type: EmploymentType | null;
  pinned: boolean;
};

export function readFilters(params: URLSearchParams): Filters {
  const status = params.get('status');
  const work = params.get('work');
  const type = params.get('type');

  return {
    q: params.get('q') ?? '',
    status: isOneOf(STATUSES, status) ? status : null,
    work: isOneOf(WORK_FORMATS, work) ? work : null,
    type: isOneOf(EMPLOYMENT_TYPES, type) ? type : null,
    pinned: params.get('pinned') === '1',
  };
}

export function matchesQuery(application: Application, query: string): boolean {
  const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);

  if (tokens.length === 0) {
    return true;
  }

  const haystack = [
    application.title,
    application.companyName ?? '',
    application.description ?? '',
    ...application.skills.map((skill) => skill.name),
  ]
    .join(' ')
    .toLowerCase();

  return tokens.every((token) => haystack.includes(token));
}

export function filterApplications(
  applications: readonly Application[],
  filters: Filters,
  pinnedIds: readonly string[],
): Application[] {
  return applications.filter(
    (application) =>
      matchesQuery(application, filters.q) &&
      (filters.status === null || application.status === filters.status) &&
      (filters.work === null || application.workFormat === filters.work) &&
      (filters.type === null || application.employmentType === filters.type) &&
      (!filters.pinned || pinnedIds.includes(application.id)),
  );
}

import { useQuery } from '@tanstack/react-query';
import { getApplication, getApplications } from '../api/applications';
import type { ApiError } from '../api/client';
import { getCompanies } from '../api/companies';
import { queryKeys } from '../api/queryKeys';
import type { Application, Company, Skill } from '../api/schemas';
import { getSkills } from '../api/skills';

// signal від TanStack Query скасовує запит, коли компонент зникає або ключ змінюється
export function useApplicationsQuery() {
  return useQuery<Application[], ApiError>({
    queryKey: queryKeys.applications.list(),
    queryFn: ({ signal }) => getApplications(signal),
  });
}

export function useApplicationQuery(id: string) {
  return useQuery<Application, ApiError>({
    queryKey: queryKeys.applications.detail(id),
    queryFn: ({ signal }) => getApplication(id, signal),
    enabled: id !== '',
  });
}

export function useCompaniesQuery() {
  return useQuery<Company[], ApiError>({
    queryKey: queryKeys.companies.all,
    queryFn: ({ signal }) => getCompanies(signal),
  });
}

export function useSkillsQuery() {
  return useQuery<Skill[], ApiError>({
    queryKey: queryKeys.skills.all,
    queryFn: ({ signal }) => getSkills(signal),
  });
}

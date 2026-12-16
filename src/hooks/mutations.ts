import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  changeApplicationStatus,
  createApplication,
  deleteApplication,
  deleteDocument,
  updateApplication,
  uploadDocument,
  type ApplicationPayload,
  type ApplicationUpdatePayload,
  type StatusPayload,
} from '../api/applications';
import type { ApiError } from '../api/client';
import { createCompany, type CompanyPayload } from '../api/companies';
import { queryKeys } from '../api/queryKeys';
import type { Application, ApplicationDocument, Company, Skill } from '../api/schemas';
import { createSkill } from '../api/skills';

// Після кожної зміни відгуків інвалідуємо весь кеш відгуків: список і деталі оновляться самі
function useInvalidateApplications() {
  const queryClient = useQueryClient();

  return () => queryClient.invalidateQueries({ queryKey: queryKeys.applications.all });
}

export function useCreateApplication() {
  const invalidate = useInvalidateApplications();

  return useMutation<Application, ApiError, ApplicationPayload>({
    mutationFn: createApplication,
    onSuccess: invalidate,
  });
}

export function useUpdateApplication(id: string) {
  const invalidate = useInvalidateApplications();

  return useMutation<Application, ApiError, ApplicationUpdatePayload>({
    mutationFn: (payload) => updateApplication(id, payload),
    onSuccess: invalidate,
  });
}

export function useDeleteApplication() {
  const invalidate = useInvalidateApplications();

  return useMutation<void, ApiError, string>({
    mutationFn: deleteApplication,
    onSuccess: invalidate,
  });
}

export function useChangeStatus(id: string) {
  const invalidate = useInvalidateApplications();

  return useMutation<Application, ApiError, StatusPayload>({
    mutationFn: (payload) => changeApplicationStatus(id, payload),
    onSuccess: invalidate,
  });
}

export function useUploadDocument(applicationId: string) {
  const invalidate = useInvalidateApplications();

  return useMutation<ApplicationDocument, ApiError, File>({
    mutationFn: (file) => uploadDocument(applicationId, file),
    onSuccess: invalidate,
  });
}

export function useDeleteDocument(applicationId: string) {
  const invalidate = useInvalidateApplications();

  return useMutation<void, ApiError, string>({
    mutationFn: (documentId) => deleteDocument(applicationId, documentId),
    onSuccess: invalidate,
  });
}

export function useCreateCompany() {
  const queryClient = useQueryClient();

  return useMutation<Company, ApiError, CompanyPayload>({
    mutationFn: createCompany,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.companies.all }),
  });
}

export function useCreateSkill() {
  const queryClient = useQueryClient();

  return useMutation<Skill, ApiError, string>({
    mutationFn: createSkill,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.skills.all }),
  });
}

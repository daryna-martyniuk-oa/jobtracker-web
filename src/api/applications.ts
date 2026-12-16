import { z } from 'zod';
import type { ApplicationStatus, Currency, EmploymentType, WorkFormat } from '../types/lookups';
import { apiUrl, isFallbackActive, request, requestVoid } from './client';
import {
  applicationSchema,
  documentSchema,
  type Application,
  type ApplicationDocument,
} from './schemas';

export type AttributesPayload = {
  salaryMin: number | null;
  salaryMax: number | null;
  currency: Currency | null;
  location: string | null;
  source: string | null;
  vacancyUrl: string | null;
  priority: number | null;
  responseDeadline: string | null;
};

export type ApplicationPayload = {
  companyId: string;
  title: string;
  description: string | null;
  appliedAt: string;
  workFormat: WorkFormat | null;
  employmentType: EmploymentType | null;
  attributes: AttributesPayload;
  skillIds: string[];
};

export type ApplicationUpdatePayload = Omit<ApplicationPayload, 'companyId' | 'appliedAt'>;

export type StatusPayload = {
  status: ApplicationStatus;
  comment: string | null;
};

export function getApplications(signal?: AbortSignal): Promise<Application[]> {
  return request('/applications', z.array(applicationSchema), { signal });
}

export function getApplication(id: string, signal?: AbortSignal): Promise<Application> {
  return request(`/applications/${id}`, applicationSchema, { signal });
}

export function createApplication(payload: ApplicationPayload): Promise<Application> {
  return request('/applications', applicationSchema, { method: 'POST', body: payload });
}

export function updateApplication(
  id: string,
  payload: ApplicationUpdatePayload,
): Promise<Application> {
  return request(`/applications/${id}`, applicationSchema, { method: 'PUT', body: payload });
}

export function deleteApplication(id: string): Promise<void> {
  return requestVoid(`/applications/${id}`, { method: 'DELETE' });
}

export function changeApplicationStatus(id: string, payload: StatusPayload): Promise<Application> {
  return request(`/applications/${id}/status`, applicationSchema, {
    method: 'PATCH',
    body: payload,
  });
}

export function uploadDocument(applicationId: string, file: File): Promise<ApplicationDocument> {
  const form = new FormData();
  form.append('file', file);

  return request(`/applications/${applicationId}/documents`, documentSchema, {
    method: 'POST',
    form,
  });
}

export function deleteDocument(applicationId: string, documentId: string): Promise<void> {
  return requestVoid(`/applications/${applicationId}/documents/${documentId}`, {
    method: 'DELETE',
  });
}

export function documentUrl(applicationId: string, documentId: string): string | null {
  if (isFallbackActive()) return null;
  return apiUrl(`/applications/${applicationId}/documents/${documentId}`);
}

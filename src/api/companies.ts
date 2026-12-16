import { z } from 'zod';
import { request } from './client';
import { companySchema, type Company } from './schemas';

export type CompanyPayload = {
  name: string;
  website: string | null;
  notes: string | null;
};

export function getCompanies(signal?: AbortSignal): Promise<Company[]> {
  return request('/companies', z.array(companySchema), { signal });
}

export function createCompany(payload: CompanyPayload): Promise<Company> {
  return request('/companies', companySchema, { method: 'POST', body: payload });
}

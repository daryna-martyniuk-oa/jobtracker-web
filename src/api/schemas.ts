import { z } from 'zod';
import { CURRENCIES, EMPLOYMENT_TYPES, STATUSES, WORK_FORMATS } from '../types/lookups';

export const skillSchema = z.object({
  id: z.string(),
  name: z.string(),
  createdAt: z.string(),
});

export const companySchema = z.object({
  id: z.string(),
  name: z.string(),
  website: z.string().nullable(),
  notes: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string().nullable(),
});

export const attributesSchema = z.object({
  salaryMin: z.number().nullable(),
  salaryMax: z.number().nullable(),
  currency: z.enum(CURRENCIES).nullable(),
  location: z.string().nullable(),
  source: z.string().nullable(),
  vacancyUrl: z.string().nullable(),
  priority: z.number().nullable(),
  responseDeadline: z.string().nullable(),
});

export const documentSchema = z.object({
  id: z.string(),
  originalName: z.string(),
  contentType: z.string(),
  sizeBytes: z.number(),
  uploadedAt: z.string(),
});

export const statusHistorySchema = z.object({
  id: z.string(),
  status: z.enum(STATUSES),
  changedAt: z.string(),
  comment: z.string().nullable(),
});

export const applicationSchema = z.object({
  id: z.string(),
  companyId: z.string(),
  companyName: z.string().nullable(),
  title: z.string(),
  description: z.string().nullable(),
  status: z.enum(STATUSES),
  workFormat: z.enum(WORK_FORMATS).nullable(),
  employmentType: z.enum(EMPLOYMENT_TYPES).nullable(),
  appliedAt: z.string(),
  createdAt: z.string(),
  updatedAt: z.string().nullable(),
  attributes: attributesSchema,
  skills: z.array(skillSchema),
  documents: z.array(documentSchema),
  statusHistory: z.array(statusHistorySchema),
});

export type Skill = z.infer<typeof skillSchema>;
export type Company = z.infer<typeof companySchema>;
export type ApplicationAttributes = z.infer<typeof attributesSchema>;
export type ApplicationDocument = z.infer<typeof documentSchema>;
export type StatusHistoryEntry = z.infer<typeof statusHistorySchema>;
export type Application = z.infer<typeof applicationSchema>;

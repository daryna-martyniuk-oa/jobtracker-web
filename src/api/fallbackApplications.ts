import { z } from 'zod';
import type { Application } from './schemas';
import { attributesSchema } from './schemas';
import { demoTimestamp, newDemoId, readDemoDatabase, updateDemoDatabase } from './fallbackDatabase';
import { requireDemoApplication } from './fallbackCommon';
import { EMPLOYMENT_TYPES, STATUSES, WORK_FORMATS } from '../types/lookups';

const createPayloadSchema = z.object({
  companyId: z.string(),
  title: z.string(),
  description: z.string().nullable(),
  appliedAt: z.string(),
  workFormat: z.enum(WORK_FORMATS).nullable(),
  employmentType: z.enum(EMPLOYMENT_TYPES).nullable(),
  attributes: attributesSchema,
  skillIds: z.array(z.string()),
});

const updatePayloadSchema = createPayloadSchema.omit({ companyId: true, appliedAt: true });
const statusPayloadSchema = z.object({
  status: z.enum(STATUSES),
  comment: z.string().nullable(),
});

function parseBody<T>(schema: z.ZodType<T>, body: unknown): T {
  const parsed = schema.safeParse(body);
  if (!parsed.success) throw new Error('Некоректні дані запиту для демо-сховища.');
  return parsed.data;
}

export async function getDemoApplications(): Promise<Application[]> {
  return structuredClone((await readDemoDatabase()).applications);
}

export async function getDemoApplication(id: string): Promise<Application> {
  return structuredClone(requireDemoApplication((await readDemoDatabase()).applications, id));
}

export function createDemoApplication(body: unknown): Promise<Application> {
  const payload = parseBody(createPayloadSchema, body);
  return updateDemoDatabase((database) => {
    const company = database.companies.find((item) => item.id === payload.companyId);
    if (!company) throw new Error('Компанію не знайдено.');

    const skills = payload.skillIds.map((id) => {
      const skill = database.skills.find((item) => item.id === id);
      if (!skill) throw new Error('Один із вибраних скілів не знайдено.');
      return skill;
    });
    const now = demoTimestamp();
    const application: Application = {
      id: newDemoId(),
      companyId: company.id,
      companyName: company.name,
      title: payload.title,
      description: payload.description,
      status: 'Applied',
      workFormat: payload.workFormat,
      employmentType: payload.employmentType,
      appliedAt: payload.appliedAt,
      createdAt: now,
      updatedAt: null,
      attributes: payload.attributes,
      skills,
      documents: [],
      statusHistory: [{ id: newDemoId(), status: 'Applied', changedAt: now, comment: null }],
    };
    database.applications.unshift(application);
    return application;
  });
}

export function updateDemoApplication(id: string, body: unknown): Promise<Application> {
  const payload = parseBody(updatePayloadSchema, body);
  return updateDemoDatabase((database) => {
    const application = requireDemoApplication(database.applications, id);
    const { skillIds, ...applicationFields } = payload;
    const skills = skillIds.map((skillId) => {
      const skill = database.skills.find((item) => item.id === skillId);
      if (!skill) throw new Error('Один із вибраних скілів не знайдено.');
      return skill;
    });
    Object.assign(application, { ...applicationFields, skills, updatedAt: demoTimestamp() });
    return application;
  });
}

export function deleteDemoApplication(id: string): Promise<void> {
  return updateDemoDatabase((database) => {
    requireDemoApplication(database.applications, id);
    database.applications = database.applications.filter((item) => item.id !== id);
  });
}

export function changeDemoApplicationStatus(id: string, body: unknown): Promise<Application> {
  const payload = parseBody(statusPayloadSchema, body);
  return updateDemoDatabase((database) => {
    const application = requireDemoApplication(database.applications, id);
    const now = demoTimestamp();
    application.status = payload.status;
    application.updatedAt = now;
    application.statusHistory.push({
      id: newDemoId(),
      status: payload.status,
      changedAt: now,
      comment: payload.comment,
    });
    return application;
  });
}

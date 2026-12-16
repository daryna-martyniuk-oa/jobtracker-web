import { z } from 'zod';
import type { Company, Skill } from './schemas';
import { demoTimestamp, newDemoId, readDemoDatabase, updateDemoDatabase } from './fallbackDatabase';

const companyPayloadSchema = z.object({
  name: z.string().trim().min(1),
  website: z.string().nullable(),
  notes: z.string().nullable(),
});
const skillPayloadSchema = z.object({ name: z.string().trim().min(1) });

function parseBody<T>(schema: z.ZodType<T>, body: unknown): T {
  const parsed = schema.safeParse(body);
  if (!parsed.success) throw new Error('Некоректні дані запиту для демо-сховища.');
  return parsed.data;
}

export async function getDemoCompanies(): Promise<Company[]> {
  return structuredClone((await readDemoDatabase()).companies);
}

export function createDemoCompany(body: unknown): Promise<Company> {
  const payload = parseBody(companyPayloadSchema, body);
  return updateDemoDatabase((database) => {
    if (
      database.companies.some(
        (company) => company.name.toLowerCase() === payload.name.toLowerCase(),
      )
    ) {
      throw new Error('Компанія з такою назвою вже існує.');
    }

    const company: Company = {
      id: newDemoId(),
      ...payload,
      createdAt: demoTimestamp(),
      updatedAt: null,
    };
    database.companies.unshift(company);
    return company;
  });
}

export async function getDemoSkills(): Promise<Skill[]> {
  return structuredClone((await readDemoDatabase()).skills);
}

export function createDemoSkill(body: unknown): Promise<Skill> {
  const { name } = parseBody(skillPayloadSchema, body);
  return updateDemoDatabase((database) => {
    if (database.skills.some((skill) => skill.name.toLowerCase() === name.toLowerCase())) {
      throw new Error('Такий скіл уже існує.');
    }

    const skill: Skill = { id: newDemoId(), name, createdAt: demoTimestamp() };
    database.skills.push(skill);
    return skill;
  });
}

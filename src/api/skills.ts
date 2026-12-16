import { z } from 'zod';
import { request } from './client';
import { skillSchema, type Skill } from './schemas';

export function getSkills(signal?: AbortSignal): Promise<Skill[]> {
  return request('/skills', z.array(skillSchema), { signal });
}

export function createSkill(name: string): Promise<Skill> {
  return request('/skills', skillSchema, { method: 'POST', body: { name } });
}

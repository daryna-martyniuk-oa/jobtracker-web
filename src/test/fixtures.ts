import type { Application, Company, Skill } from '../api/schemas';

export const companyFixture: Company = {
  id: 'company-acme',
  name: 'Acme',
  website: null,
  notes: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: null,
};

export const skillFixture: Skill = {
  id: 'skill-typescript',
  name: 'TypeScript',
  createdAt: '2026-01-01T00:00:00.000Z',
};

export function applicationFixture(overrides: Partial<Application> = {}): Application {
  return {
    id: 'application-1',
    companyId: companyFixture.id,
    companyName: companyFixture.name,
    title: 'Senior Frontend Engineer',
    description: 'Build accessible web applications.',
    status: 'Applied',
    workFormat: 'Remote',
    employmentType: 'FullTime',
    appliedAt: '2026-12-01',
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: null,
    attributes: {
      salaryMin: null,
      salaryMax: null,
      currency: null,
      location: null,
      source: null,
      vacancyUrl: null,
      priority: null,
      responseDeadline: null,
      ...overrides.attributes,
    },
    skills: [skillFixture],
    documents: [],
    statusHistory: [],
    ...overrides,
  };
}

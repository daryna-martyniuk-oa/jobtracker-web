import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import demoDatabaseJson from '../../public/db.json?raw';

const seed = {
  applications: [
    {
      id: 'app-1',
      companyId: 'company-1',
      companyName: 'Example',
      title: 'Frontend Developer',
      description: 'Initial application',
      status: 'Applied',
      workFormat: 'Remote',
      employmentType: 'FullTime',
      appliedAt: '2026-01-01',
      createdAt: '2026-01-01T10:00:00.000Z',
      updatedAt: null,
      attributes: {
        salaryMin: 1000,
        salaryMax: 2000,
        currency: 'USD',
        location: 'Remote',
        source: null,
        vacancyUrl: null,
        priority: null,
        responseDeadline: null,
      },
      skills: [{ id: 'skill-1', name: 'React', createdAt: '2026-01-01T10:00:00.000Z' }],
      documents: [],
      statusHistory: [
        {
          id: 'history-1',
          status: 'Applied',
          changedAt: '2026-01-01T10:00:00.000Z',
          comment: null,
        },
      ],
    },
  ],
  companies: [
    {
      id: 'company-1',
      name: 'Example',
      website: null,
      notes: null,
      createdAt: '2026-01-01T10:00:00.000Z',
      updatedAt: null,
    },
  ],
  skills: [{ id: 'skill-1', name: 'React', createdAt: '2026-01-01T10:00:00.000Z' }],
};

function jsonResponse(data: unknown): Response {
  return new Response(JSON.stringify(data), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  });
}

function stubDatabaseFetch() {
  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    if (String(input) === '/db.json') {
      const data: unknown = JSON.parse(demoDatabaseJson);
      return jsonResponse(data);
    }
    throw new TypeError('Failed to fetch');
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

describe('demo API fallback', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it('supports catalog, application, status, and document metadata operations', async () => {
    vi.stubEnv('VITE_API_URL', '');
    stubDatabaseFetch();

    const [
      {
        createApplication,
        changeApplicationStatus,
        deleteApplication,
        deleteDocument,
        getApplications,
        uploadDocument,
      },
      companies,
      skills,
      client,
    ] = await Promise.all([
      import('../api/applications'),
      import('../api/companies'),
      import('../api/skills'),
      import('../api/client'),
    ]);

    const original = await getApplications();
    expect(original).toHaveLength(5);

    const company = await companies.createCompany({
      name: 'New Company',
      website: null,
      notes: null,
    });
    const skill = await skills.createSkill('Vitest');
    const created = await createApplication({
      companyId: company.id,
      title: 'UI Engineer',
      description: null,
      appliedAt: '2026-02-01',
      workFormat: 'Hybrid',
      employmentType: 'FullTime',
      attributes: {
        salaryMin: null,
        salaryMax: null,
        currency: null,
        location: null,
        source: null,
        vacancyUrl: null,
        priority: 1,
        responseDeadline: null,
      },
      skillIds: [skill.id],
    });

    const changed = await changeApplicationStatus(created.id, {
      status: 'Interview',
      comment: 'First call',
    });
    expect(changed.statusHistory.at(-1)).toMatchObject({
      status: 'Interview',
      comment: 'First call',
    });

    const document = await uploadDocument(
      created.id,
      new File(['resume'], 'resume.pdf', { type: 'application/pdf' }),
    );
    expect(document.originalName).toBe('resume.pdf');
    await deleteDocument(created.id, document.id);
    await deleteApplication(created.id);

    expect(await getApplications()).toHaveLength(5);
    expect(client.isFallbackActive()).toBe(true);
    expect(localStorage.getItem('jobtracker:demo-db:v1')).not.toBeNull();
  });

  it('uses the configured REST API while it is available', async () => {
    vi.stubEnv('VITE_API_URL', 'https://api.example.test');
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      expect(String(input)).toBe('https://api.example.test/applications');
      return jsonResponse(seed.applications);
    });
    vi.stubGlobal('fetch', fetchMock);

    const [{ getApplications }, client] = await Promise.all([
      import('../api/applications'),
      import('../api/client'),
    ]);

    expect(await getApplications()).toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(client.isFallbackActive()).toBe(false);
  });

  it('falls back to the local database after a network failure', async () => {
    vi.stubEnv('VITE_API_URL', 'https://api.example.test');
    const fetchMock = stubDatabaseFetch();

    const [{ getApplications }, client] = await Promise.all([
      import('../api/applications'),
      import('../api/client'),
    ]);

    expect(await getApplications()).toHaveLength(5);
    expect(fetchMock.mock.calls.map(([url]) => String(url))).toEqual([
      'https://api.example.test/applications',
      '/db.json',
    ]);
    expect(client.isFallbackActive()).toBe(true);
  });
});

import {
  changeDemoApplicationStatus,
  createDemoApplication,
  deleteDemoApplication,
  getDemoApplication,
  getDemoApplications,
  updateDemoApplication,
} from './fallbackApplications';
import {
  createDemoCompany,
  createDemoSkill,
  getDemoCompanies,
  getDemoSkills,
} from './fallbackCatalog';
import { deleteDemoDocument, uploadDemoDocument } from './fallbackDocuments';

export type FallbackRequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  form?: FormData;
  signal?: AbortSignal;
};

export async function fallbackRequest(
  path: string,
  options: FallbackRequestOptions = {},
): Promise<unknown> {
  const method = options.method ?? 'GET';
  if (options.signal?.aborted) throw new DOMException('Запит скасовано.', 'AbortError');

  if (path === '/applications') {
    if (method === 'GET') return getDemoApplications();
    if (method === 'POST') return createDemoApplication(options.body);
  }

  const applicationRoute = /^\/applications\/([^/]+)(?:\/(.+))?$/.exec(path);
  if (applicationRoute) {
    const [, id, action] = applicationRoute;
    if (!action) {
      if (method === 'GET') return getDemoApplication(id);
      if (method === 'PUT') return updateDemoApplication(id, options.body);
      if (method === 'DELETE') return deleteDemoApplication(id);
    }
    if (action === 'status' && method === 'PATCH') {
      return changeDemoApplicationStatus(id, options.body);
    }
    if (action === 'documents' && method === 'POST') {
      return uploadDemoDocument(id, options.form);
    }
    const documentRoute = /^documents\/([^/]+)$/.exec(action);
    if (documentRoute && method === 'DELETE') {
      return deleteDemoDocument(id, documentRoute[1]);
    }
  }

  if (path === '/companies') {
    if (method === 'GET') return getDemoCompanies();
    if (method === 'POST') return createDemoCompany(options.body);
  }

  if (path === '/skills') {
    if (method === 'GET') return getDemoSkills();
    if (method === 'POST') return createDemoSkill(options.body);
  }

  throw new Error(`Демо-сховище не підтримує операцію ${method} ${path}.`);
}

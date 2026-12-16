import { z, type ZodType } from 'zod';
import { fallbackRequest, type FallbackRequestOptions } from './fallbackStore';

const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');
let fallbackActive = API_URL === '';

export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: Record<string, string[]>;

  constructor(status: number, message: string, fieldErrors: Record<string, string[]> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  return new ApiError(0, error instanceof Error ? error.message : 'Сталася невідома помилка');
}

export function isFallbackActive(): boolean {
  return fallbackActive;
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
}

class NetworkRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NetworkRequestError';
  }
}

const problemSchema = z.object({
  title: z.string().optional(),
  errors: z.record(z.string(), z.array(z.string())).optional(),
});

// Бекенд повертає 400 як JSON (ValidationProblemDetails), а 404/409/500 як простий текст
async function readError(response: Response): Promise<ApiError> {
  const contentType = response.headers.get('content-type') ?? '';

  if (contentType.includes('json')) {
    const data: unknown = await response.json().catch(() => null);
    const parsed = problemSchema.safeParse(data);

    if (parsed.success) {
      return new ApiError(
        response.status,
        parsed.data.title ?? 'Не вдалося виконати запит',
        parsed.data.errors ?? {},
      );
    }
  }

  const text = await response.text().catch(() => '');
  return new ApiError(response.status, text || `Помилка ${response.status}`);
}

type RequestOptions = FallbackRequestOptions;

async function requestFallback<T>(
  path: string,
  schema: ZodType<T>,
  options: RequestOptions,
): Promise<T> {
  try {
    return schema.parse(await fallbackRequest(path, options));
  } catch (error) {
    if (isAbortError(error)) throw error;
    if (error instanceof ApiError) throw error;
    if (error instanceof z.ZodError) {
      throw new ApiError(500, 'Демо-сховище містить дані несумісного формату.');
    }
    throw new ApiError(0, error instanceof Error ? error.message : 'Помилка демо-сховища.');
  }
}

async function send(
  path: string,
  { method = 'GET', body, form, signal }: RequestOptions,
): Promise<Response> {
  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      signal,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: form ?? (body === undefined ? undefined : JSON.stringify(body)),
    });
  } catch (error) {
    if (isAbortError(error)) {
      throw error;
    }

    throw new NetworkRequestError(
      error instanceof Error ? error.message : 'Network request failed',
    );
  }

  fallbackActive = false;
  if (!response.ok) {
    throw await readError(response);
  }

  return response;
}

// Відповідь перевіряється схемою: сирі дані з мережі (unknown) стають типізованими
export async function request<T>(
  path: string,
  schema: ZodType<T>,
  options: RequestOptions = {},
): Promise<T> {
  if (!API_URL) {
    fallbackActive = true;
    return requestFallback(path, schema, options);
  }

  try {
    const response = await send(path, options);
    const data: unknown = await response.json();
    return schema.parse(data);
  } catch (error) {
    if (!(error instanceof NetworkRequestError)) throw error;
    fallbackActive = true;
    return requestFallback(path, schema, options);
  }
}

export async function requestVoid(path: string, options: RequestOptions = {}): Promise<void> {
  if (!API_URL) {
    fallbackActive = true;
    try {
      await fallbackRequest(path, options);
      return;
    } catch (error) {
      if (isAbortError(error)) throw error;
      throw new ApiError(0, error instanceof Error ? error.message : 'Помилка демо-сховища.');
    }
  }

  try {
    await send(path, options);
  } catch (error) {
    if (!(error instanceof NetworkRequestError)) throw error;
    fallbackActive = true;
    try {
      await fallbackRequest(path, options);
    } catch (fallbackError) {
      if (isAbortError(fallbackError)) throw fallbackError;
      throw new ApiError(
        0,
        fallbackError instanceof Error ? fallbackError.message : 'Помилка демо-сховища.',
      );
    }
  }
}

export function apiUrl(path: string): string {
  return `${API_URL}${path}`;
}

import { z, type ZodType } from 'zod';

const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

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
  return error instanceof ApiError ? error : new ApiError(0, 'Сталася невідома помилка');
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError';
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

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  form?: FormData;
  signal?: AbortSignal;
};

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

    throw new ApiError(0, 'Немає зв’язку з сервером. Перевір підключення й спробуй ще раз.');
  }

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
  const response = await send(path, options);
  const data: unknown = await response.json();
  return schema.parse(data);
}

export async function requestVoid(path: string, options: RequestOptions = {}): Promise<void> {
  await send(path, options);
}

export function apiUrl(path: string): string {
  return `${API_URL}${path}`;
}

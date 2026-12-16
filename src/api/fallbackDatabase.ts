import { z } from 'zod';
import { applicationSchema, companySchema, skillSchema } from './schemas';

export const DEMO_STORAGE_KEY = 'jobtracker:demo-db:v1';

export const demoDatabaseSchema = z.object({
  applications: z.array(applicationSchema),
  companies: z.array(companySchema),
  skills: z.array(skillSchema),
});

export type DemoDatabase = z.infer<typeof demoDatabaseSchema>;

let databaseCache: DemoDatabase | null = null;
let initialization: Promise<DemoDatabase> | null = null;
let writeQueue: Promise<void> = Promise.resolve();
let idSequence = 0;

function parseDatabase(value: unknown): DemoDatabase {
  const parsed = demoDatabaseSchema.safeParse(value);
  if (!parsed.success) {
    throw new Error(
      'Демо-сховище має некоректний формат. Очисть його дані та перезавантаж сторінку.',
    );
  }
  return parsed.data;
}

function saveDatabase(database: DemoDatabase): void {
  try {
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(database));
  } catch {
    throw new Error('Не вдалося зберегти демо-дані. Перевір вільне місце у сховищі браузера.');
  }
}

async function initializeDatabase(): Promise<DemoDatabase> {
  const stored = localStorage.getItem(DEMO_STORAGE_KEY);
  if (stored !== null) {
    let data: unknown;
    try {
      data = JSON.parse(stored);
    } catch {
      throw new Error('Демо-сховище пошкоджене. Очисть його дані та перезавантаж сторінку.');
    }
    return parseDatabase(data);
  }

  const response = await fetch('/db.json');
  if (!response.ok) {
    throw new Error(`Не вдалося завантажити початкові демо-дані (${response.status}).`);
  }

  const database = parseDatabase(await response.json());
  saveDatabase(database);
  return database;
}

export function readDemoDatabase(): Promise<DemoDatabase> {
  if (databaseCache) return Promise.resolve(databaseCache);

  if (!initialization) {
    initialization = initializeDatabase()
      .then((database) => {
        databaseCache = database;
        return database;
      })
      .catch((error: unknown) => {
        initialization = null;
        throw error;
      });
  }

  return initialization;
}

export function updateDemoDatabase<T>(update: (database: DemoDatabase) => T): Promise<T> {
  const operation = writeQueue.then(async () => {
    const database = structuredClone(await readDemoDatabase());
    const result = update(database);
    saveDatabase(database);
    databaseCache = database;
    return structuredClone(result);
  });

  writeQueue = operation.then(
    () => undefined,
    () => undefined,
  );
  return operation;
}

export function newDemoId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  idSequence += 1;
  return `demo-${Date.now()}-${idSequence}`;
}

export function demoTimestamp(): string {
  return new Date().toISOString();
}

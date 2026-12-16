import type { Application } from './schemas';

export function requireDemoApplication(applications: Application[], id: string): Application {
  const application = applications.find((item) => item.id === id);
  if (!application) throw new Error('Відгук не знайдено.');
  return application;
}

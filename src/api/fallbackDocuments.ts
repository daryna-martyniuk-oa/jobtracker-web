import type { ApplicationDocument } from './schemas';
import { demoTimestamp, newDemoId, updateDemoDatabase } from './fallbackDatabase';
import { requireDemoApplication } from './fallbackCommon';

const MAX_FILE_SIZE = 10 * 1024 * 1024;

export function uploadDemoDocument(
  applicationId: string,
  form: FormData | undefined,
): Promise<ApplicationDocument> {
  const file = form?.get('file');
  if (typeof File === 'undefined' || !(file instanceof File)) {
    throw new Error('Не вдалося прочитати файл для демо-сховища.');
  }
  if (file.size > MAX_FILE_SIZE) {
    throw new Error('Файл перевищує максимальний розмір 10 МБ.');
  }

  return updateDemoDatabase((database) => {
    const application = requireDemoApplication(database.applications, applicationId);
    const document: ApplicationDocument = {
      id: newDemoId(),
      originalName: file.name,
      contentType: file.type || 'application/octet-stream',
      sizeBytes: file.size,
      uploadedAt: demoTimestamp(),
    };
    application.documents.push(document);
    application.updatedAt = document.uploadedAt;
    return document;
  });
}

export function deleteDemoDocument(applicationId: string, documentId: string): Promise<void> {
  return updateDemoDatabase((database) => {
    const application = requireDemoApplication(database.applications, applicationId);
    if (!application.documents.some((item) => item.id === documentId)) {
      throw new Error('Документ не знайдено.');
    }
    application.documents = application.documents.filter((item) => item.id !== documentId);
    application.updatedAt = demoTimestamp();
  });
}

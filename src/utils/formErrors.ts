// Ключі помилок бекенда ("Title", "Attributes.SalaryMin", "$.skillIds[0]") зводимо до одного вигляду
export function normalizeFieldKey(key: string): string {
  return key
    .replace(/^\$\./, '')
    .replace(/\[\d+\]/g, '')
    .toLowerCase();
}

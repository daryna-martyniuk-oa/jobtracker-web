export type TextPart = { text: string; isMatch: boolean };

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Розбиває текст на частини; збіги з запитом (кілька слів, без урахування регістру) позначає isMatch
export function splitByQuery(text: string, query: string): TextPart[] {
  const tokens = query
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);

  if (tokens.length === 0) {
    return [{ text, isMatch: false }];
  }

  const pattern = new RegExp(`(${tokens.map(escapeRegExp).join('|')})`, 'giu');

  // Через одну група захоплення: непарні індекси це збіги
  return text
    .split(pattern)
    .map((part, index) => ({ text: part, isMatch: index % 2 === 1 }))
    .filter((part) => part.text !== '');
}

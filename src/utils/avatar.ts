// Ініціали: перші літери перших двох слів, або дві літери єдиного слова
export function getInitials(name: string): string {
  const words = name
    .trim()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
  const first = words[0];

  if (first === undefined) {
    return '?';
  }

  const second = words[1];
  const letters = second === undefined ? first.slice(0, 2) : first.slice(0, 1) + second.slice(0, 1);

  return letters.toUpperCase();
}

// Стабільний відтінок 0-359 з назви: одна й та сама компанія завжди має той самий колір
export function getHue(name: string): number {
  let hash = 0;

  for (const char of name.toLowerCase()) {
    hash = (hash * 31 + (char.codePointAt(0) ?? 0)) % 360000;
  }

  return hash % 360;
}

export const STATUSES = [
  'Applied',
  'TestTask',
  'Interview',
  'Offer',
  'Rejected',
  'Withdrawn',
] as const;
export const WORK_FORMATS = ['Remote', 'Hybrid', 'Office'] as const;
export const EMPLOYMENT_TYPES = [
  'FullTime',
  'PartTime',
  'Internship',
  'Freelance',
  'Contract',
] as const;
export const CURRENCIES = ['USD', 'EUR', 'UAH'] as const;

export type ApplicationStatus = (typeof STATUSES)[number];
export type WorkFormat = (typeof WORK_FORMATS)[number];
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];
export type Currency = (typeof CURRENCIES)[number];

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  Applied: 'Відгук надіслано',
  TestTask: 'Тестове завдання',
  Interview: 'Співбесіда',
  Offer: 'Оффер',
  Rejected: 'Відмова',
  Withdrawn: 'Відкликано',
};

export const WORK_FORMAT_LABELS: Record<WorkFormat, string> = {
  Remote: 'Віддалено',
  Hybrid: 'Гібрид',
  Office: 'Офіс',
};

export const EMPLOYMENT_TYPE_LABELS: Record<EmploymentType, string> = {
  FullTime: 'Повна зайнятість',
  PartTime: 'Часткова зайнятість',
  Internship: 'Стажування',
  Freelance: 'Фріланс',
  Contract: 'Контракт',
};

// Перевірка значення з URL чи форми: звужує string до одного з допустимих
export function isOneOf<T extends string>(values: readonly T[], value: string | null): value is T {
  return values.some((item) => item === value);
}

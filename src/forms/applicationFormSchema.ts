import { z } from 'zod';
import { CURRENCIES, EMPLOYMENT_TYPES, WORK_FORMATS } from '../types/lookups';
import { isHttpUrl, todayIso } from '../utils/format';

const optionalInt = z
  .number('Введи число')
  .int('Введи ціле число')
  .min(0, 'Значення не може бути від’ємним')
  .optional();

export const applicationFormSchema = z
  .object({
    companyId: z.string().min(1, 'Оберіть компанію'),
    title: z.string().trim().min(3, 'Мінімум 3 символи').max(255, 'Максимум 255 символів'),
    description: z
      .string()
      .trim()
      .max(500, 'Максимум 500 символів')
      .refine((value) => value === '' || value.length >= 3, 'Мінімум 3 символи або залиш порожнім'),
    appliedAt: z
      .string()
      .min(1, 'Вкажи дату відгуку')
      .refine(
        (value) => value <= todayIso(new Date(Date.now() + 86_400_000)),
        'Дата не може бути в майбутньому',
      ),
    workFormat: z.union([z.enum(WORK_FORMATS), z.literal('')]),
    employmentType: z.union([z.enum(EMPLOYMENT_TYPES), z.literal('')]),
    skillIds: z.array(z.string()).min(1, 'Обери хоча б один скіл'),
    salaryMin: optionalInt,
    salaryMax: optionalInt,
    currency: z.union([z.enum(CURRENCIES), z.literal('')]),
    location: z.string().trim().max(255, 'Максимум 255 символів'),
    source: z.string().trim().max(100, 'Максимум 100 символів'),
    vacancyUrl: z
      .string()
      .trim()
      .max(1000, 'Максимум 1000 символів')
      .refine(
        (value) => value === '' || isHttpUrl(value),
        'Введи посилання, що починається з http або https',
      ),
    priority: z
      .number('Введи число')
      .int('Введи ціле число')
      .min(1, 'Від 1 до 5')
      .max(5, 'Від 1 до 5')
      .optional(),
    responseDeadline: z.string(),
  })
  .superRefine((value, context) => {
    if (
      value.salaryMin !== undefined &&
      value.salaryMax !== undefined &&
      value.salaryMax < value.salaryMin
    ) {
      context.addIssue({
        code: 'custom',
        path: ['salaryMax'],
        message: 'Максимум не може бути меншим за мінімум',
      });
    }

    const hasSalary = value.salaryMin !== undefined || value.salaryMax !== undefined;

    if (hasSalary && value.currency === '') {
      context.addIssue({
        code: 'custom',
        path: ['currency'],
        message: 'Вкажи валюту, якщо є зарплата',
      });
    }
  });

export type ApplicationFormValues = z.infer<typeof applicationFormSchema>;

import { z } from 'zod';
import { isHttpUrl } from '../utils/format';

export const companyFormSchema = z.object({
  name: z.string().trim().min(1, 'Вкажи назву компанії').max(255, 'Максимум 255 символів'),
  website: z
    .string()
    .trim()
    .max(500, 'Максимум 500 символів')
    .refine(
      (value) => value === '' || isHttpUrl(value),
      'Введи посилання, що починається з http або https',
    ),
  notes: z.string().trim().max(4000, 'Максимум 4000 символів'),
});

export type CompanyFormValues = z.infer<typeof companyFormSchema>;

import { z } from 'zod';

export const POLICY_VERSION = '2026-12-19';
export const MAX_BODY_BYTES = 8192;
export const MAX_PHOTO_BYTES = 10 * 1024 * 1024;
export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'];

export const requestSchema = z.object({
  email: z.string().trim().min(1, 'Вкажіть email.').max(254).email('Перевірте email.'),
  parentName: z.string().trim().max(100, 'До 100 символів.').default(''),
  childName: z.string().trim().min(1, 'Вкажіть ім’я дитини.').max(60, 'До 60 символів.'),
  childAge: z.number({ error: 'Вкажіть вік дитини.' }).int('Вкажіть цілий вік.').min(3, 'Вік від 3 до 8 років.').max(8, 'Вік від 3 до 8 років.'),
  bookLanguage: z.enum(['uk', 'en'], { error: 'Оберіть мову книги.' }),
  bookTheme: z.enum(['space', 'forest', 'dinosaurs'], { error: 'Оберіть тему пригоди.' }),
  childInterests: z.string().trim().max(500, 'До 500 символів.').default(''),
  privacyConsent: z.literal(true, { error: 'Потрібна ваша згода.' }),
  company: z.string().max(0, 'Не вдалося прийняти заявку.').default(''),
}).strict();

export type BookRequest = z.output<typeof requestSchema>;
export type BookRequestInput = z.input<typeof requestSchema>;
// `sent` is a legacy provider-acceptance value, never proof of inbox delivery.
export const notificationStatusSchema = z.enum(['accepted', 'unknown', 'sent', 'pending', 'failed', 'sending']);
export type RequestResult = { requestId: string; notification: z.infer<typeof notificationStatusSchema> };

export function validatePhoto(file: Pick<File, 'size' | 'type'>): string | null {
  if (!PHOTO_TYPES.includes(file.type)) return 'Оберіть JPG, PNG, WebP, HEIC або HEIF.';
  if (file.size > MAX_PHOTO_BYTES) return 'Оберіть фото розміром до 10 МБ.';
  if (file.size === 0) return 'Файл порожній. Оберіть інше фото.';
  return null;
}

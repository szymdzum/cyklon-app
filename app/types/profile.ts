import { z } from 'zod/v4';

export const ProfileSchema = z.object({
  id: z.uuid(),
  username: z.string(),
  city: z.string(),
  bgg_username: z.nullable(z.string()),
  created_at: z.string(),
});

export const ProfileFormSchema = z.object({
  username: z.string().min(1).max(50),
  city: z.string().min(1).max(100),
  bgg_username: z
    .string()
    .transform((v) => (v === '' ? null : v))
    .pipe(z.nullable(z.string().max(50))),
});

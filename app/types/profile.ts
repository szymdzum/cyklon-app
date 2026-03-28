import { z } from "zod/v4";

export const ProfileSchema = z.object({
  id: z.uuid(),
  username: z.string(),
  city: z.string(),
  bgg_username: z.nullable(z.string()),
  contact_method: z.nullable(z.string()),
  contact_label: z.nullable(z.string()),
  created_at: z.string(),
});

export type Profile = z.infer<typeof ProfileSchema>;

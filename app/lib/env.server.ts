import { z } from "zod/v4";

const EnvSchema = z.object({
  SUPABASE_URL: z.url(),
  SUPABASE_ANON_KEY: z.string().min(1),
  SITE_URL: z.url(),
});

function validateEnv() {
  const result = EnvSchema.safeParse(process.env);
  if (!result.success) {
    throw new Error(
      `Missing or invalid environment variables:\n${z.prettifyError(result.error)}`
    );
  }
  return result.data;
}

export const env = validateEnv();

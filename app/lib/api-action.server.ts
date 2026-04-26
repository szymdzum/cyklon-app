import { data } from 'react-router';
import { z } from 'zod/v4';

import type { TypedSupabaseClient } from '../middleware/context';
import type { User } from '@supabase/supabase-js';

export function actionSuccess<T extends Record<string, unknown>>(payload?: T) {
  return data({ ok: true as const, ...(payload ?? ({} as T)) });
}

export function actionError(
  error: string,
  init: { status: number; redirect?: string } = { status: 400 },
) {
  return data(
    {
      ok: false as const,
      error,
      ...(init.redirect ? { redirect: init.redirect } : {}),
    },
    { status: init.status },
  );
}

export function requireApiUser(user: User | null): User {
  if (!user) {
    throw actionError('Unauthorized', { status: 401 });
  }
  return user;
}

export async function parseForm<T extends z.ZodType>(
  request: Request,
  schema: T,
): Promise<z.infer<T>> {
  const raw = Object.fromEntries(await request.formData());
  const result = schema.safeParse(raw);
  if (!result.success) {
    throw actionError(z.prettifyError(result.error), { status: 400 });
  }
  return result.data;
}

/**
 * Throws a 403 with `redirect: '/profile'` if the user has no profile row.
 * `event_attendees.user_id` and `events.host_id` both FK to `profiles(id)`,
 * so without this guard a verified user without a profile gets opaque DB errors.
 */
export async function requireProfile(supabase: TypedSupabaseClient, userId: string) {
  const { data: profile } = await supabase.from('profiles').select('id').eq('id', userId).single();

  if (!profile) {
    throw actionError('Profile required', { status: 403, redirect: '/profile' });
  }

  return profile;
}

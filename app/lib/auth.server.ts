import { data } from 'react-router';

import { actionError } from './api-action.server';

import type { TypedSupabaseClient } from './supabase.server';
import type { User } from '@supabase/supabase-js';

export function requireApiUser(user: User | null): User {
  if (!user) {
    throw actionError('Unauthorized', { status: 401 });
  }
  return user;
}

/**
 * Throws a 403 with `redirect: '/profile'` if the user has no profile row.
 * `event_attendees.user_id` and `events.host_id` both FK to `profiles(id)`,
 * so without this guard a verified user without a profile gets opaque DB errors.
 *
 * The redirect field is part of this guard's contract — clients (e.g.
 * EventForm) read `result.redirect` to navigate. Built inline rather than
 * via `actionError` so the generic helper stays single-purpose.
 */
export async function requireProfile(supabase: TypedSupabaseClient, userId: string) {
  const { data: profile } = await supabase.from('profiles').select('id').eq('id', userId).single();

  if (!profile) {
    throw data(
      { ok: false as const, error: 'Profile required', redirect: '/profile' },
      { status: 403 },
    );
  }

  return profile;
}

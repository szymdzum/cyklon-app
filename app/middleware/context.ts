import { createContext } from 'react-router';

import type { SupabaseClient, User } from '@supabase/supabase-js';

export const supabaseContext = createContext<SupabaseClient>();
export const supabaseHeadersContext = createContext<Headers>();
export const userContext = createContext<User | null>();

export function requireUserFromContext(
  context: Readonly<{ get: (ctx: ReturnType<typeof createContext<User | null>>) => User | null }>,
): User {
  const user = context.get(userContext);
  if (!user) {
    throw new Error('User not found in context. Is requireUser middleware applied?');
  }
  return user;
}

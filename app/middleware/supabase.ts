import { createSupabaseServerClient } from '../lib/supabase.server';

import { supabaseContext, userContext } from './context';

import type { MiddlewareFunction } from 'react-router';

type ServerMiddleware = MiddlewareFunction<Response>;

/**
 * Per-request Supabase client + cookie forwarding.
 * Applied at root: every route gets a working client and any auth-cookie
 * writes (refresh, sign-in, etc.) are flushed onto the response.
 *
 * Does NOT call `auth.getUser()`. Routes that need a verified user opt in
 * via the `setUser` middleware below — keeps cheap routes (geocode,
 * search-venues, /about) off the Supabase Auth roundtrip.
 */
export const setSupabaseClient: ServerMiddleware = async ({ request, context }, next) => {
  const { supabase, headers } = createSupabaseServerClient(request);
  context.set(supabaseContext, supabase);

  const response = await next();

  for (const [key, value] of headers.entries()) {
    response.headers.append(key, value);
  }

  return response;
};

/**
 * Verifies the session against the Auth server and populates `userContext`.
 * Apply on routes that read the current user. Inherits the supabase client
 * from `setSupabaseClient`.
 */
export const setUser: ServerMiddleware = async ({ context }, next) => {
  const supabase = context.get(supabaseContext);
  const {
    data: { user },
  } = await supabase.auth.getUser();
  context.set(userContext, user);
  return next();
};

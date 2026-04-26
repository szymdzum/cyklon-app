import { createServerClient, parseCookieHeader, serializeCookieHeader } from '@supabase/ssr';

import { env } from './env.server';

import type { Database } from '../types/database';
import type { SupabaseClient } from '@supabase/supabase-js';

export type TypedSupabaseClient = SupabaseClient<Database>;

/**
 * Creates a per-request Supabase server client.
 *
 * Cookie flow:
 *  - `getAll()` reads cookies off the inbound `Request`.
 *  - `setAll()` appends `Set-Cookie` entries to a local `Headers` object that
 *    is closed over and returned alongside the client.
 *  - The `setSupabaseClient` middleware iterates `headers.entries()` AFTER
 *    `await next()` and copies them onto the response.
 *
 * Correctness assumption: any Supabase auth call that mutates cookies
 * (sign-in, sign-out, refresh during `getUser()`, code exchange) is
 * `await`ed inside the request lifecycle — i.e. before the middleware's
 * iteration loop runs. `@supabase/ssr@0.9.x` only writes cookies inside
 * awaited `auth.*` methods, so this holds today. If a future supabase-ssr
 * release writes cookies lazily on a different code path, the flush loop
 * would need to move (e.g. into a Response transform).
 */
export function createSupabaseServerClient(request: Request) {
  const headers = new Headers();

  const supabase = createServerClient<Database>(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return parseCookieHeader(request.headers.get('Cookie') ?? '').map((c) => ({
          name: c.name,
          value: c.value ?? '',
        }));
      },
      setAll(cookiesToSet) {
        for (const { name, value, options } of cookiesToSet) {
          headers.append('Set-Cookie', serializeCookieHeader(name, value, options));
        }
      },
    },
  });

  return { supabase, headers };
}

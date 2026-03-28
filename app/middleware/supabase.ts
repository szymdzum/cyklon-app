import { createSupabaseServerClient } from '../lib/supabase.server';

import { supabaseContext, userContext } from './context';

import type { MiddlewareFunction } from 'react-router';

type ServerMiddleware = MiddlewareFunction<Response>;

export const supabaseMiddleware: ServerMiddleware = async ({ request, context }, next) => {
  const { supabase, headers } = createSupabaseServerClient(request);
  const {
    data: { session },
  } = await supabase.auth.getSession();

  context.set(supabaseContext, supabase);
  context.set(userContext, session?.user ?? null);

  const response = await next();

  for (const [key, value] of headers.entries()) {
    response.headers.append(key, value);
  }

  return response;
};

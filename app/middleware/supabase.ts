import { createSupabaseServerClient } from '../lib/supabase.server';

import { supabaseContext, supabaseHeadersContext, userContext } from './context';

import type { MiddlewareFunction } from 'react-router';

type ServerMiddleware = MiddlewareFunction<Response>;

export const supabaseMiddleware: ServerMiddleware = async ({ request, context }, next) => {
  const { supabase, headers } = createSupabaseServerClient(request);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  context.set(supabaseContext, supabase);
  context.set(supabaseHeadersContext, headers);
  context.set(userContext, user);

  const response = await next();

  for (const [key, value] of headers.entries()) {
    response.headers.append(key, value);
  }

  return response;
};

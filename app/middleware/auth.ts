import { redirect } from 'react-router';

import { supabaseContext, userContext } from './context';

import type { MiddlewareFunction } from 'react-router';

type ServerMiddleware = MiddlewareFunction<Response>;

export const requireUser: ServerMiddleware = async ({ request, context }, next) => {
  const sessionUser = context.get(userContext);
  if (!sessionUser) {
    const url = new URL(request.url);
    throw redirect(`/login?redirectTo=${encodeURIComponent(url.pathname)}`);
  }

  const supabase = context.get(supabaseContext);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const url = new URL(request.url);
    throw redirect(`/login?redirectTo=${encodeURIComponent(url.pathname)}`);
  }

  context.set(userContext, user);
  return next();
};

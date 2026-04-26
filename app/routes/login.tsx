import { redirect } from 'react-router';

import { actionError, actionSuccess } from '../lib/api-action.server';
import { env } from '../lib/env.server';
import { supabaseContext, userContext } from '../middleware/context';
import { setUser } from '../middleware/supabase';

import type { Route } from './+types/login';

export const middleware: Route.MiddlewareFunction[] = [setUser];

export async function loader({ context }: Route.LoaderArgs) {
  const sessionUser = context.get(userContext);
  if (sessionUser) {
    const supabase = context.get(supabaseContext);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) throw redirect('/');
  }

  throw redirect('/?panel=login');
}

export async function action({ request, context }: Route.ActionArgs) {
  const supabase = context.get(supabaseContext);
  const formData = await request.formData();
  const email = String(formData.get('email'));
  const redirectTo = String(formData.get('redirectTo') ?? '/');

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${env.SITE_URL}/auth/callback?redirectTo=${encodeURIComponent(redirectTo)}`,
    },
  });

  if (error) {
    return actionError(error.message, { status: 400 });
  }

  return actionSuccess({ email });
}

export default function Login() {
  return null;
}

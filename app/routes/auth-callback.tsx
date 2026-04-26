import { redirect } from 'react-router';

import { logger } from '../lib/logger';
import { safeRedirectPath } from '../lib/redirect';
import { supabaseContext } from '../middleware/context';

import type { Route } from './+types/auth-callback';

export async function loader({ request, context }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const redirectTo = safeRedirectPath(url.searchParams.get('redirectTo'));

  if (code) {
    const supabase = context.get(supabaseContext);
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return redirect(redirectTo);
    }

    logger.error('Auth callback error', { message: error.message });
  }

  return redirect(`/login?redirectTo=${encodeURIComponent(redirectTo)}`);
}

export default function AuthCallback() {
  return null;
}

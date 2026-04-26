import { data } from 'react-router';

import { actionError, actionSuccess, parseForm } from '../lib/api-action.server';
import { requireApiUser } from '../lib/auth.server';
import { supabaseContext, userContext } from '../middleware/context';
import { setUser } from '../middleware/supabase';
import { ProfileFormSchema, ProfileSchema } from '../types/profile';

import type { Route } from './+types/api.profile';

export const middleware: Route.MiddlewareFunction[] = [setUser];

export async function loader({ context }: Route.LoaderArgs) {
  const user = context.get(userContext);
  if (!user) return data({ profile: null, isAuthenticated: false });

  const supabase = context.get(supabaseContext);
  const { data: row } = await supabase.from('profiles').select('*').eq('id', user.id).single();

  const result = row ? ProfileSchema.safeParse(row) : null;
  const profile = result?.success ? result.data : null;

  return data({ profile, isAuthenticated: true });
}

export async function action({ request, context }: Route.ActionArgs) {
  const user = requireApiUser(context.get(userContext));
  const v = await parseForm(request, ProfileFormSchema);

  const supabase = context.get(supabaseContext);
  const { error } = await supabase.from('profiles').upsert({
    id: user.id,
    username: v.username,
    city: v.city,
    bgg_username: v.bgg_username,
  });

  if (error) {
    return actionError(error.message, { status: 500 });
  }

  return actionSuccess();
}

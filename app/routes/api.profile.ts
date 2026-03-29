import { data } from 'react-router';
import { z } from 'zod/v4';

import { supabaseContext, userContext } from '../middleware/context';
import { ProfileSchema } from '../types/profile';

import type { Route } from './+types/api.profile';

export async function loader({ context }: Route.LoaderArgs) {
  const user = context.get(userContext);
  if (!user) return data({ profile: null });

  const supabase = context.get(supabaseContext);
  const { data: row } = await supabase.from('profiles').select('*').eq('id', user.id).single();

  const result = row ? ProfileSchema.safeParse(row) : null;
  const profile = result?.success ? result.data : null;

  return data({ profile });
}

const ProfileFormSchema = z.object({
  username: z.string().min(1).max(50),
  city: z.string().min(1).max(100),
  bgg_username: z
    .string()
    .transform((v) => (v === '' ? null : v))
    .pipe(z.nullable(z.string().max(50))),
});

export async function action({ request, context }: Route.ActionArgs) {
  const user = context.get(userContext);
  if (!user) return data({ error: 'Unauthorized' }, { status: 401 });

  const supabase = context.get(supabaseContext);
  const formData = await request.formData();
  const raw = Object.fromEntries(formData);
  const result = ProfileFormSchema.safeParse(raw);

  if (!result.success) {
    return data({ error: z.prettifyError(result.error) }, { status: 400 });
  }

  const v = result.data;

  const { error } = await supabase.from('profiles').upsert({
    id: user.id,
    username: v.username,
    city: v.city,
    bgg_username: v.bgg_username,
  });

  if (error) {
    return data({ error: error.message }, { status: 500 });
  }

  return data({ saved: true });
}

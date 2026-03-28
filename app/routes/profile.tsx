import { FormattedMessage } from 'react-intl';
import { Form, redirect, data } from 'react-router';
import { z } from 'zod/v4';

import { PageShell } from '../components/PageShell';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { useTranslation } from '../hooks/useTranslation';
import { safeRedirectPath } from '../lib/redirect';
import { requireUser } from '../middleware/auth';
import { supabaseContext, requireUserFromContext } from '../middleware/context';
import { ProfileSchema } from '../types/profile';

import type { Route } from './+types/profile';

export function meta(_args: Route.MetaArgs) {
  return [{ title: 'Profil | Cyklon' }];
}

export const middleware: Route.MiddlewareFunction[] = [requireUser];

export async function loader({ context }: Route.LoaderArgs) {
  const supabase = context.get(supabaseContext);
  const user = requireUserFromContext(context);

  const { data: row } = await supabase.from('profiles').select('*').eq('id', user.id).single();

  const result = row ? ProfileSchema.safeParse(row) : null;
  const profile = result?.success ? result.data : null;

  return { user, profile };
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
  const supabase = context.get(supabaseContext);
  const user = requireUserFromContext(context);

  const formData = await request.formData();
  const raw = Object.fromEntries(formData);
  const result = ProfileFormSchema.safeParse(raw);

  if (!result.success) {
    return data({ error: z.prettifyError(result.error) });
  }

  const v = result.data;

  const { error } = await supabase.from('profiles').upsert({
    id: user.id,
    username: v.username,
    city: v.city,
    bgg_username: v.bgg_username,
  });

  if (error) {
    return data({ error: error.message });
  }

  const redirectTo = new URL(request.url).searchParams.get('redirectTo');
  if (redirectTo) return redirect(safeRedirectPath(redirectTo));

  return data({ saved: true });
}

export default function Profile({ loaderData, actionData }: Route.ComponentProps) {
  const { t } = useTranslation();
  const { profile } = loaderData;
  const isNew = !profile;

  return (
    <PageShell title={t(isNew ? 'profile.createTitle' : 'profile.title')}>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 max-w-sm mx-auto">
        {'saved' in (actionData ?? {}) && (
          <p className="text-sm text-green-600 mb-4">
            <FormattedMessage id="profile.saved" />
          </p>
        )}
        {'error' in (actionData ?? {}) && (
          <p className="text-sm text-red-600 mb-4">{(actionData as { error: string }).error}</p>
        )}

        <Form method="post" className="space-y-4">
          <div>
            <Label htmlFor="username" className="mb-1">
              <FormattedMessage id="profile.username" />
            </Label>
            <Input
              id="username"
              name="username"
              type="text"
              required
              defaultValue={profile?.username ?? ''}
            />
          </div>

          <div>
            <Label htmlFor="city" className="mb-1">
              <FormattedMessage id="profile.city" />
            </Label>
            <Input id="city" name="city" type="text" required defaultValue={profile?.city ?? ''} />
          </div>

          <div>
            <Label htmlFor="bgg_username" className="mb-1">
              <FormattedMessage id="profile.bggUsername" />
            </Label>
            <Input
              id="bgg_username"
              name="bgg_username"
              type="text"
              defaultValue={profile?.bgg_username ?? ''}
            />
          </div>

          <Button type="submit" className="w-full">
            <FormattedMessage id="profile.save" />
          </Button>
        </Form>
      </div>
    </PageShell>
  );
}

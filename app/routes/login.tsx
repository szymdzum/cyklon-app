import { useState } from 'react';
import { FormattedMessage } from 'react-intl';
import { Form, redirect, data } from 'react-router';

import { PageShell } from '../components/PageShell';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { useTranslation } from '../hooks/useTranslation';
import { env } from '../lib/env.server';
import { supabaseContext, userContext } from '../middleware/context';

import type { Route } from './+types/login';

export function meta(_args: Route.MetaArgs) {
  return [{ title: 'Logowanie | Cyklon' }];
}

export async function loader({ request, context }: Route.LoaderArgs) {
  const sessionUser = context.get(userContext);
  if (sessionUser) {
    const supabase = context.get(supabaseContext);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) throw redirect('/');
  }

  const url = new URL(request.url);
  const redirectTo = url.searchParams.get('redirectTo') ?? '/';

  return { redirectTo };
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
    return data({ error: error.message, email });
  }

  return data({ sent: true, email });
}

export default function Login({ loaderData, actionData }: Route.ComponentProps) {
  const { t } = useTranslation();
  const [email, setEmail] = useState(actionData?.email ?? '');

  if (actionData && 'sent' in actionData) {
    return (
      <PageShell title={t('auth.loginTitle')}>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <p className="text-sm text-gray-700">
            <FormattedMessage id="auth.magicLinkSent" values={{ email: actionData.email }} />
          </p>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell title={t('auth.loginTitle')}>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 max-w-sm mx-auto">
        <Form method="post" className="space-y-4">
          <input type="hidden" name="redirectTo" value={loaderData.redirectTo} />

          <div>
            <Label htmlFor="email" className="mb-1">
              <FormattedMessage id="auth.emailLabel" />
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('auth.emailPlaceholder')}
            />
          </div>

          {actionData && 'error' in actionData && (
            <p className="text-sm text-red-600">{actionData.error}</p>
          )}

          <Button type="submit" className="w-full">
            <FormattedMessage id="auth.sendMagicLink" />
          </Button>
        </Form>
      </div>
    </PageShell>
  );
}

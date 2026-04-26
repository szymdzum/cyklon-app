import { useState } from 'react';
import { FormattedMessage } from 'react-intl';
import { useFetcher } from 'react-router';

import { useTranslation } from '../../hooks/useTranslation';
import { Button } from '../ui/button';
import { FormFeedback } from '../ui/form-feedback';
import { Input } from '../ui/input';
import { Label } from '../ui/label';

import type { action as loginAction } from '../../routes/login';

interface LoginPanelContentProps {
  redirectTo?: string;
}

export function LoginPanelContent({ redirectTo = '/' }: LoginPanelContentProps) {
  const { t } = useTranslation();
  const fetcher = useFetcher<typeof loginAction>();
  const [email, setEmail] = useState('');

  const result = fetcher.data;
  const sent = result?.ok === true;
  const error = result && !result.ok ? result.error : null;

  if (sent) {
    return (
      <div className="p-4 text-center">
        <p className="text-sm text-ink-2">
          <FormattedMessage id="auth.magicLinkSent" values={{ email }} />
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-2">
        <FormattedMessage id="auth.loginRequired" />
      </p>

      <fetcher.Form method="post" action="/login" className="space-y-3">
        <input type="hidden" name="redirectTo" value={redirectTo} />

        <div>
          <Label htmlFor="panel-email" className="mb-1">
            <FormattedMessage id="auth.emailLabel" />
          </Label>
          <Input
            id="panel-email"
            name="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t('auth.emailPlaceholder')}
          />
        </div>

        <FormFeedback error={error} />

        <Button type="submit" className="w-full" disabled={fetcher.state !== 'idle'}>
          <FormattedMessage id="auth.sendMagicLink" />
        </Button>
      </fetcher.Form>
    </div>
  );
}

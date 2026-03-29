import { useState } from 'react';
import { FormattedMessage } from 'react-intl';
import { useFetcher } from 'react-router';

import { useTranslation } from '../../hooks/useTranslation';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';

interface LoginPanelContentProps {
  redirectTo?: string;
}

export function LoginPanelContent({ redirectTo = '/' }: LoginPanelContentProps) {
  const { t } = useTranslation();
  const fetcher = useFetcher();
  const [email, setEmail] = useState('');

  const sent = fetcher.data && 'sent' in fetcher.data;
  const error = fetcher.data && 'error' in fetcher.data ? fetcher.data.error : null;

  if (sent) {
    return (
      <div className="p-4 text-center">
        <p className="text-sm text-gray-700">
          <FormattedMessage id="auth.magicLinkSent" values={{ email }} />
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">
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

        {error && <p className="text-sm text-red-600">{String(error)}</p>}

        <Button type="submit" className="w-full" disabled={fetcher.state !== 'idle'}>
          <FormattedMessage id="auth.sendMagicLink" />
        </Button>
      </fetcher.Form>
    </div>
  );
}

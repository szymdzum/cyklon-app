import { useEffect } from 'react';
import { FormattedMessage } from 'react-intl';
import { useFetcher } from 'react-router';

import { Button } from '../ui/button';
import { FormFeedback } from '../ui/form-feedback';
import { Input } from '../ui/input';
import { Label } from '../ui/label';

import type { action as profileAction, loader as profileLoader } from '../../routes/api.profile';

export function ProfilePanelContent() {
  const loadFetcher = useFetcher<typeof profileLoader>();
  const saveFetcher = useFetcher<typeof profileAction>();

  useEffect(() => {
    if (loadFetcher.state === 'idle' && !loadFetcher.data) {
      loadFetcher.load('/api/profile');
    }
  }, [loadFetcher]);

  const profile = loadFetcher.data?.profile ?? null;
  const isLoading = !loadFetcher.data && loadFetcher.state !== 'idle';
  const saveResult = saveFetcher.data;
  const saved = saveResult?.ok === true;
  const saveError = saveResult && !saveResult.ok ? saveResult.error : null;

  if (isLoading) {
    return <div className="text-sm text-ink-3 py-4 text-center">...</div>;
  }

  return (
    <div className="space-y-4">
      <FormFeedback
        success={saved ? <FormattedMessage id="profile.saved" /> : null}
        error={saveError}
      />

      <saveFetcher.Form method="post" action="/api/profile" className="space-y-4">
        <div>
          <Label htmlFor="panel-username" className="mb-1">
            <FormattedMessage id="profile.username" />
          </Label>
          <Input
            id="panel-username"
            name="username"
            type="text"
            required
            defaultValue={profile?.username ?? ''}
          />
        </div>

        <div>
          <Label htmlFor="panel-city" className="mb-1">
            <FormattedMessage id="profile.city" />
          </Label>
          <Input
            id="panel-city"
            name="city"
            type="text"
            required
            defaultValue={profile?.city ?? ''}
          />
        </div>

        <div>
          <Label htmlFor="panel-bgg" className="mb-1">
            <FormattedMessage id="profile.bggUsername" />
          </Label>
          <Input
            id="panel-bgg"
            name="bgg_username"
            type="text"
            defaultValue={profile?.bgg_username ?? ''}
          />
        </div>

        <Button type="submit" className="w-full" disabled={saveFetcher.state !== 'idle'}>
          <FormattedMessage id="profile.save" />
        </Button>
      </saveFetcher.Form>
    </div>
  );
}

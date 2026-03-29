import { useEffect } from 'react';
import { FormattedMessage } from 'react-intl';
import { useFetcher } from 'react-router';

import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';

interface ProfileData {
  profile: {
    username: string;
    city: string;
    bgg_username: string | null;
  } | null;
}

export function ProfilePanelContent() {
  const loadFetcher = useFetcher<ProfileData>();
  const saveFetcher = useFetcher();

  useEffect(() => {
    if (loadFetcher.state === 'idle' && !loadFetcher.data) {
      loadFetcher.load('/api/profile');
    }
  }, [loadFetcher]);

  const profile = loadFetcher.data?.profile ?? null;
  const isLoading = !loadFetcher.data && loadFetcher.state !== 'idle';
  const saveResult = saveFetcher.data as { saved?: boolean; error?: string } | undefined;

  if (isLoading) {
    return <div className="text-sm text-gray-400 py-4 text-center">...</div>;
  }

  return (
    <div className="space-y-4">
      {saveResult?.saved && (
        <p className="text-sm text-green-600">
          <FormattedMessage id="profile.saved" />
        </p>
      )}
      {saveResult?.error && <p className="text-sm text-red-600">{saveResult.error}</p>}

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

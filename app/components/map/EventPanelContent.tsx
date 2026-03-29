import { useState, useEffect } from 'react';
import { FormattedMessage } from 'react-intl';
import { Link, useFetcher } from 'react-router';

import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

import type { ActionResult } from '../../types/action';
import type { Event } from '../../types/event';

interface EventPanelContentProps {
  event: Event;
  isHost: boolean;
  isLoggedIn: boolean;
  onMutated: () => void;
}

export function EventPanelContent({
  event,
  isHost,
  isLoggedIn,
  onMutated,
}: EventPanelContentProps) {
  const deleteFetcher = useFetcher();
  const joinFetcher = useFetcher();
  const [hasJoined, setHasJoined] = useState(false);

  const deleteResult = deleteFetcher.data as ActionResult | undefined;
  const joinResult = joinFetcher.data as ActionResult | undefined;

  useEffect(() => {
    if (deleteResult?.ok) onMutated();
  }, [deleteResult, onMutated]);

  useEffect(() => {
    if (joinResult?.ok) {
      const intent = joinFetcher.formData?.get('intent');
      setHasJoined(intent === 'join');
      onMutated();
    }
  }, [joinResult, joinFetcher.formData, onMutated]);

  const isFull = event.confirmed_count >= event.max_players;
  const locationLabel = event.venue_name ?? event.custom_location ?? '';
  const intent = hasJoined ? 'leave' : 'join';

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        <Badge variant="secondary" className="bg-green-100 text-green-800">
          <FormattedMessage id={`event.type.${event.type}`} />
        </Badge>
        <Badge variant="secondary" className="bg-gray-100 text-gray-700">
          <FormattedMessage id={`event.experience.${event.experience ?? 'any'}`} />
        </Badge>
      </div>

      <dl className="space-y-2 text-sm">
        <div className="flex gap-2">
          <dt className="text-gray-400 w-20 shrink-0">
            <FormattedMessage id="event.date" />
          </dt>
          <dd>
            {event.date} {event.start_time.slice(0, 5)}
          </dd>
        </div>

        {locationLabel && (
          <div className="flex gap-2">
            <dt className="text-gray-400 w-20 shrink-0">
              <FormattedMessage id="event.location" />
            </dt>
            <dd>
              {event.venue_id ? (
                <Link to={`/venue/${event.venue_id}`} className="text-blue-600 hover:underline">
                  {locationLabel}
                </Link>
              ) : (
                locationLabel
              )}
            </dd>
          </div>
        )}

        <div className="flex gap-2">
          <dt className="text-gray-400 w-20 shrink-0">
            <FormattedMessage id="event.maxPlayers" />
          </dt>
          <dd>
            <FormattedMessage
              id="event.players"
              values={{ confirmed: event.confirmed_count, max: event.max_players }}
            />
          </dd>
        </div>
      </dl>

      {event.description && (
        <p className="text-sm text-gray-600 border-t border-gray-100 pt-3">{event.description}</p>
      )}

      <p className="text-xs text-gray-400">
        <FormattedMessage id="event.hostedBy" values={{ host: event.host_username }} />
      </p>

      <div className="pt-2 border-t border-gray-100 space-y-2">
        {!isLoggedIn && (
          <Link
            to={`/login?redirectTo=/?event=${event.id}`}
            className="text-sm text-blue-600 hover:underline"
          >
            <FormattedMessage id="event.loginToJoin" />
          </Link>
        )}

        {isLoggedIn && isHost && (
          <p className="text-xs text-gray-500">
            <FormattedMessage id="event.youAreHost" />
          </p>
        )}

        {isLoggedIn && !isHost && (
          <joinFetcher.Form method="post" action="/api/event-join">
            <input type="hidden" name="eventId" value={event.id} />
            <input type="hidden" name="intent" value={intent} />
            {hasJoined ? (
              <Button
                type="submit"
                variant="outline"
                size="sm"
                className="w-full"
                disabled={joinFetcher.state !== 'idle'}
              >
                <FormattedMessage id="event.leave" />
              </Button>
            ) : (
              <Button
                type="submit"
                size="sm"
                className="w-full"
                disabled={joinFetcher.state !== 'idle' || isFull}
              >
                <FormattedMessage id={isFull ? 'event.full' : 'event.join'} />
              </Button>
            )}
          </joinFetcher.Form>
        )}

        {isHost && (
          <deleteFetcher.Form method="post" action="/api/event-delete">
            <input type="hidden" name="eventId" value={event.id} />
            <Button
              type="submit"
              variant="destructive"
              size="sm"
              className="w-full"
              disabled={deleteFetcher.state !== 'idle'}
            >
              <FormattedMessage id="event.delete" />
            </Button>
          </deleteFetcher.Form>
        )}
      </div>
    </div>
  );
}

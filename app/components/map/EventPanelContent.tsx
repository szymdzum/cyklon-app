import { useEffect } from 'react';
import { FormattedMessage } from 'react-intl';
import { Link, useFetcher } from 'react-router';

import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { FormFeedback } from '../ui/form-feedback';

import type { action as eventDeleteAction } from '../../routes/api.event-delete';
import type { action as eventJoinAction } from '../../routes/api.event-join';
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
  const deleteFetcher = useFetcher<typeof eventDeleteAction>();
  const joinFetcher = useFetcher<typeof eventJoinAction>();

  const deleteResult = deleteFetcher.data;
  const joinResult = joinFetcher.data;

  useEffect(() => {
    if (deleteResult?.ok) onMutated();
  }, [deleteResult, onMutated]);

  useEffect(() => {
    if (joinResult?.ok) onMutated();
  }, [joinResult, onMutated]);

  const isFull = event.confirmed_count >= event.max_players;
  const locationLabel = event.venue_name ?? event.custom_location ?? '';
  const intent = event.is_attending ? 'leave' : 'join';
  const mutationError =
    (joinResult && !joinResult.ok ? joinResult.error : null) ??
    (deleteResult && !deleteResult.ok ? deleteResult.error : null);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        <Badge variant="secondary" className="bg-accent-soft text-accent-ink">
          <FormattedMessage id={`event.type.${event.type}`} />
        </Badge>
        <Badge variant="secondary" className="bg-paper-3 text-ink-2">
          <FormattedMessage id={`event.experience.${event.experience ?? 'any'}`} />
        </Badge>
      </div>

      <dl className="space-y-2 text-sm">
        <div className="flex gap-2">
          <dt className="text-ink-3 w-20 shrink-0">
            <FormattedMessage id="event.date" />
          </dt>
          <dd>
            {event.date} {event.start_time.slice(0, 5)}
          </dd>
        </div>

        {locationLabel && (
          <div className="flex gap-2">
            <dt className="text-ink-3 w-20 shrink-0">
              <FormattedMessage id="event.location" />
            </dt>
            <dd>
              {event.venue_id ? (
                <Link to={`/venue/${event.venue_id}`} className="text-accent-ink hover:underline">
                  {locationLabel}
                </Link>
              ) : (
                locationLabel
              )}
            </dd>
          </div>
        )}

        <div className="flex gap-2">
          <dt className="text-ink-3 w-20 shrink-0">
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
        <p className="text-sm text-ink-2 border-t border-ink/10 pt-3">{event.description}</p>
      )}

      <p className="text-xs text-ink-3">
        <FormattedMessage id="event.hostedBy" values={{ host: event.host_username }} />
      </p>

      <div className="pt-2 border-t border-ink/10 space-y-2">
        {!isLoggedIn && (
          <Link
            to={`/login?redirectTo=/?event=${event.id}`}
            className="text-sm text-accent-ink hover:underline"
          >
            <FormattedMessage id="event.loginToJoin" />
          </Link>
        )}

        {isLoggedIn && isHost && (
          <p className="text-xs text-ink-3">
            <FormattedMessage id="event.youAreHost" />
          </p>
        )}

        {isLoggedIn && !isHost && (
          <joinFetcher.Form method="post" action="/api/event-join">
            <input type="hidden" name="eventId" value={event.id} />
            <input type="hidden" name="intent" value={intent} />
            {event.is_attending ? (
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

        <FormFeedback error={mutationError} />
      </div>
    </div>
  );
}

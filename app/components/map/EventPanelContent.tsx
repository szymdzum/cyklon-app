import { useEffect } from 'react';
import { FormattedMessage } from 'react-intl';
import { Link, useFetcher } from 'react-router';

import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

import type { ActionResult } from '../../types/action';
import type { EventMapItem } from '../../types/event';

interface EventPanelContentProps {
  event: EventMapItem;
  isHost: boolean;
  onDeleted: () => void;
}

export function EventPanelContent({ event, isHost, onDeleted }: EventPanelContentProps) {
  const fetcher = useFetcher();
  const result = fetcher.data as ActionResult | undefined;
  const isDeleting = fetcher.state !== 'idle';

  useEffect(() => {
    if (result?.ok) onDeleted();
  }, [result, onDeleted]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        <Badge variant="secondary" className="bg-green-100 text-green-800">
          {event.date}
        </Badge>
        <Badge variant="secondary" className="bg-gray-100 text-gray-700">
          {event.start_time.slice(0, 5)}
        </Badge>
      </div>

      <div className="text-sm text-gray-700">
        <FormattedMessage
          id="event.players"
          values={{ confirmed: event.confirmed_count, max: event.max_players }}
        />
      </div>

      <Link
        to={`/event/${event.id}`}
        className="block text-sm text-blue-600 hover:underline pt-2 border-t border-gray-100"
      >
        <FormattedMessage id="event.details" /> &rarr;
      </Link>

      {isHost && (
        <fetcher.Form method="post" action="/api/event-delete">
          <input type="hidden" name="eventId" value={event.id} />
          <Button
            type="submit"
            variant="destructive"
            size="sm"
            className="w-full"
            disabled={isDeleting}
          >
            <FormattedMessage id="event.delete" />
          </Button>
        </fetcher.Form>
      )}
    </div>
  );
}

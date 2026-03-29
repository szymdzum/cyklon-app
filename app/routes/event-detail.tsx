import { useEffect } from 'react';
import { FormattedMessage } from 'react-intl';
import { Map, Marker } from 'react-map-gl/maplibre';
import { useFetcher, useNavigate } from 'react-router';
import 'maplibre-gl/dist/maplibre-gl.css';
import { z } from 'zod/v4';

import { MapPin } from '../components/map/MapPin';
import { PageShell } from '../components/PageShell';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { MAP_STYLE, UUID_RE } from '../lib/constants';
import { notFound, serverError } from '../lib/errors.server';
import { getEventById } from '../lib/queries.server';
import { supabaseContext, userContext } from '../middleware/context';
import { EventSchema } from '../types/event';

import type { Route } from './+types/event-detail';

export function meta({ data }: Route.MetaArgs) {
  if (!data) return [{ title: 'Nie znaleziono' }];
  return [{ title: `${data.event.title} | Cyklon` }];
}

export async function loader({ params, context }: Route.LoaderArgs) {
  if (!UUID_RE.test(params.id)) notFound();

  const supabase = context.get(supabaseContext);
  const user = context.get(userContext);

  const { data: rows, error } = await getEventById(supabase, params.id);

  if (error) serverError('Failed to load event');

  const result = z.array(EventSchema).safeParse(rows);

  if (!result.success) {
    console.error('Event validation failed', result.error.issues);
    serverError('Invalid event data');
  }

  const event = result.data[0];
  if (!event) notFound();

  return { event, userId: user?.id ?? null };
}

export default function EventDetailPage({ loaderData }: Route.ComponentProps) {
  const { event, userId } = loaderData;
  const isHost = userId === event.host_id;
  const fetcher = useFetcher();
  const navigate = useNavigate();

  const deleted =
    fetcher.data && typeof fetcher.data === 'object' && 'ok' in fetcher.data && fetcher.data.ok;

  useEffect(() => {
    if (deleted) navigate('/');
  }, [deleted, navigate]);

  const locationLabel = event.venue_name ?? event.custom_location ?? '';

  return (
    <PageShell title={event.title}>
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="h-48 w-full">
          <Map
            initialViewState={{
              longitude: event.lng,
              latitude: event.lat,
              zoom: 14,
            }}
            style={{ width: '100%', height: '100%' }}
            mapStyle={MAP_STYLE}
            interactive={false}
          >
            <Marker longitude={event.lng} latitude={event.lat} anchor="bottom">
              <MapPin color="#16a34a" />
            </Marker>
          </Map>
        </div>

        <div className="p-5 space-y-4">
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
              <dt className="text-gray-400 w-24 shrink-0">
                <FormattedMessage id="event.date" />
              </dt>
              <dd>
                {event.date} {event.start_time.slice(0, 5)}
                {event.end_time ? ` - ${event.end_time.slice(0, 5)}` : ''}
              </dd>
            </div>

            <div className="flex gap-2">
              <dt className="text-gray-400 w-24 shrink-0">
                <FormattedMessage id="event.location" />
              </dt>
              <dd>{locationLabel}</dd>
            </div>

            <div className="flex gap-2">
              <dt className="text-gray-400 w-24 shrink-0">
                <FormattedMessage id="event.minPlayers" />
              </dt>
              <dd>
                <FormattedMessage
                  id="event.players"
                  values={{
                    confirmed: event.confirmed_count,
                    max: event.max_players,
                  }}
                />
              </dd>
            </div>
          </dl>

          {event.description && (
            <p className="text-sm text-gray-600 border-t border-gray-100 pt-4">
              {event.description}
            </p>
          )}

          <p className="text-xs text-gray-400">
            <FormattedMessage id="event.hostedBy" values={{ host: event.host_username }} />
          </p>

          {isHost && (
            <fetcher.Form
              method="post"
              action="/api/event-delete"
              className="pt-2 border-t border-gray-100"
            >
              <input type="hidden" name="eventId" value={event.id} />
              <Button
                type="submit"
                variant="destructive"
                size="sm"
                disabled={fetcher.state !== 'idle'}
              >
                <FormattedMessage id="event.delete" />
              </Button>
            </fetcher.Form>
          )}
        </div>
      </div>
    </PageShell>
  );
}

import { FormattedMessage } from 'react-intl';
import { Map, Marker } from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import { z } from 'zod/v4';

import { VenuePin } from '../components/map/MapPin';
import { PageShell } from '../components/PageShell';
import { Badge } from '../components/ui/badge';
import { MAP_STYLE, UUID_RE } from '../lib/constants';
import { notFound, serverError } from '../lib/errors.server';
import { logger } from '../lib/logger';
import { getVenueById } from '../lib/queries.server';
import { safeHostname } from '../lib/url';
import { supabaseContext } from '../middleware/context';
import { VenueDetailSchema } from '../types/venue';

import type { Route } from './+types/venue-detail';

export function meta({ data: venue }: Route.MetaArgs) {
  if (!venue) return [{ title: 'Nie znaleziono' }];
  return [
    { title: `${venue.name} - ${venue.city} | Cyklon` },
    {
      name: 'description',
      content: venue.description ?? `${venue.name} - ${venue.city}`,
    },
  ];
}

export async function loader({ params, context }: Route.LoaderArgs) {
  if (!UUID_RE.test(params.id)) notFound();

  const supabase = context.get(supabaseContext);

  const { data: rows, error } = await getVenueById(supabase, params.id);

  if (error) serverError('Failed to load venue');

  const result = z.array(VenueDetailSchema).safeParse(rows);

  if (!result.success) {
    logger.error('Venue detail validation failed', { issues: result.error.issues });
    serverError('Invalid venue data');
  }

  const venue = result.data[0];
  if (!venue) notFound();

  return venue;
}

export default function VenueDetailPage({ loaderData: venue }: Route.ComponentProps) {
  return (
    <PageShell title={venue.name}>
      <div className="bg-paper-2 rounded-lg shadow-sm border border-ink/10 overflow-hidden">
        <div className="h-48 w-full">
          <Map
            initialViewState={{
              longitude: venue.lng,
              latitude: venue.lat,
              zoom: 15,
            }}
            style={{ width: '100%', height: '100%' }}
            mapStyle={MAP_STYLE}
            interactive={false}
          >
            <Marker longitude={venue.lng} latitude={venue.lat} anchor="center">
              <VenuePin type={venue.type} />
            </Marker>
          </Map>
        </div>

        <div className="p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="bg-accent-soft text-accent-ink">
              <FormattedMessage id={`venue.type.${venue.type}`} />
            </Badge>
            <span className="text-sm text-ink-3">{venue.city}</span>
          </div>

          <p className="text-sm text-ink-2">{venue.address}</p>

          {venue.description && <p className="text-sm text-ink-2">{venue.description}</p>}

          <dl className="grid grid-cols-2 gap-3 text-sm pt-2">
            {venue.phone && (
              <div>
                <dt className="text-ink-3 text-xs">
                  <FormattedMessage id="venue.phone" />
                </dt>
                <dd>
                  <a href={`tel:${venue.phone}`} className="text-accent-ink hover:underline">
                    {venue.phone}
                  </a>
                </dd>
              </div>
            )}
            {venue.opening_hours && (
              <div>
                <dt className="text-ink-3 text-xs">
                  <FormattedMessage id="venue.openingHours" />
                </dt>
                <dd>{venue.opening_hours}</dd>
              </div>
            )}
            {venue.game_library_size != null && venue.game_library_size > 0 && (
              <div>
                <dt className="text-ink-3 text-xs">
                  <FormattedMessage id="venue.gameLibrary" />
                </dt>
                <dd>
                  <FormattedMessage
                    id="venue.gameCount"
                    values={{ count: venue.game_library_size }}
                  />
                </dd>
              </div>
            )}
            {venue.website && (
              <div>
                <dt className="text-ink-3 text-xs">
                  <FormattedMessage id="venue.website" />
                </dt>
                <dd>
                  <a
                    href={venue.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent-ink hover:underline"
                  >
                    {safeHostname(venue.website)}
                  </a>
                </dd>
              </div>
            )}
          </dl>
        </div>
      </div>
    </PageShell>
  );
}

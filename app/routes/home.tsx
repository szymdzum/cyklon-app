import { z } from 'zod/v4';

import { GameMap } from '../components/map/GameMap';
import { DEFAULT_NEARBY_RADIUS_M } from '../lib/constants';
import { serverError } from '../lib/errors.server';
import { logger } from '../lib/logger';
import { getNearbyEvents, getUpcomingEvents, getVenues } from '../lib/queries.server';
import { supabaseContext, userContext } from '../middleware/context';
import { setUser } from '../middleware/supabase';
import { EventSchema } from '../types/event';
import { VenueSchema } from '../types/venue';

import type { Route } from './+types/home';

export const middleware: Route.MiddlewareFunction[] = [setUser];

export function meta(_args: Route.MetaArgs) {
  return [
    { title: 'Cyklon - Znajdź graczy w swojej okolicy' },
    {
      name: 'description',
      content: 'Mapa graczy i wydarzeń planszówkowych w Polsce. Znajdź ludzi do gry blisko siebie.',
    },
  ];
}

export async function loader({ request, context }: Route.LoaderArgs) {
  const supabase = context.get(supabaseContext);
  const user = context.get(userContext);

  const url = new URL(request.url);
  const lat = url.searchParams.get('lat');
  const lng = url.searchParams.get('lng');
  const hasLocation = lat != null && lng != null;

  const userId = user?.id ?? null;
  const eventFetch = hasLocation
    ? getNearbyEvents(supabase, Number(lng), Number(lat), DEFAULT_NEARBY_RADIUS_M, userId)
    : getUpcomingEvents(supabase, userId);

  const [venueResult, eventResult] = await Promise.all([getVenues(supabase), eventFetch]);

  if (venueResult.error) serverError('Failed to load venues');
  if (eventResult.error) {
    logger.error('Failed to load events', { error: eventResult.error });
  }

  const venues = z.array(VenueSchema).safeParse(venueResult.data);
  if (!venues.success) {
    logger.error('Venue validation failed', { issues: venues.error.issues });
    serverError('Invalid venue data');
  }

  const events = z
    .array(EventSchema)
    .catch([])
    .parse(eventResult.data ?? []);

  return {
    venues: venues.data,
    events,
    isLoggedIn: !!user,
    userId,
  };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  return <GameMap {...loaderData} />;
}

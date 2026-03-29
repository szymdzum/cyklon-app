import { z } from 'zod/v4';

import { GameMap } from '../components/map/GameMap';
import { serverError } from '../lib/errors.server';
import { getUpcomingEvents, getVenues } from '../lib/queries.server';
import { supabaseContext, userContext } from '../middleware/context';
import { EventMapSchema } from '../types/event';
import { VenueSchema } from '../types/venue';

import type { Route } from './+types/home';

export function meta(_args: Route.MetaArgs) {
  return [
    { title: 'Cyklon - Znajdź graczy w swojej okolicy' },
    {
      name: 'description',
      content: 'Mapa graczy i wydarzeń planszówkowych w Polsce. Znajdź ludzi do gry blisko siebie.',
    },
  ];
}

export async function loader({ context }: Route.LoaderArgs) {
  const supabase = context.get(supabaseContext);
  const user = context.get(userContext);

  const [venueResult, eventResult] = await Promise.all([
    getVenues(supabase),
    getUpcomingEvents(supabase),
  ]);

  if (venueResult.error) serverError('Failed to load venues');
  if (eventResult.error) {
    console.error('Failed to load events', eventResult.error);
  }

  const venues = z.array(VenueSchema).safeParse(venueResult.data);
  if (!venues.success) {
    console.error('Venue validation failed', venues.error.issues);
    serverError('Invalid venue data');
  }

  const events = z
    .array(EventMapSchema)
    .catch([])
    .parse(eventResult.data ?? []);

  return { venues: venues.data, events, isLoggedIn: !!user, userId: user?.id ?? null };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  return <GameMap {...loaderData} />;
}

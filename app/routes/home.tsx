import { z } from 'zod/v4';

import { GameMap } from '../components/map/GameMap';
import { serverError } from '../lib/errors.server';
import { supabaseContext, userContext } from '../middleware/context';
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

  const { data: rows, error } = await supabase.rpc('get_venues');

  if (error) serverError('Failed to load venues');

  const result = z.array(VenueSchema).safeParse(rows);

  if (!result.success) {
    console.error('Venue validation failed', result.error.issues);
    serverError('Invalid venue data');
  }

  return { venues: result.data, isLoggedIn: !!user };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  return <GameMap venues={loaderData.venues} isLoggedIn={loaderData.isLoggedIn} />;
}

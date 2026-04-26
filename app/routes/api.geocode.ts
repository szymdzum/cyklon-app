import { data } from 'react-router';

import { searchPhotonPlaces } from '../lib/photon.server';

import type { PlaceSearchResult } from '../types/search';
import type { Route } from './+types/api.geocode';

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const q = url.searchParams.get('q')?.trim() ?? '';

  if (q.length < 2) {
    return data({ results: [] as PlaceSearchResult[] });
  }

  return data({ results: await searchPhotonPlaces(q) });
}

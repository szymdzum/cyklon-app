import { data } from 'react-router';
import { z } from 'zod/v4';

import { POLAND_BBOX } from '../lib/constants';

import type { CityResult } from '../types/geo';
import type { Route } from './+types/api.geocode';

const PhotonFeatureSchema = z.object({
  geometry: z.object({
    coordinates: z.tuple([z.number(), z.number()]),
  }),
  properties: z.object({
    osm_id: z.number(),
    name: z.string(),
    state: z.optional(z.string()),
    countrycode: z.optional(z.string()),
  }),
});

const PhotonResponseSchema = z.object({
  features: z.array(PhotonFeatureSchema),
});

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const q = url.searchParams.get('q')?.trim() ?? '';

  if (q.length < 2) {
    return data({ results: [] as CityResult[] });
  }

  try {
    const photonUrl = new URL('https://photon.komoot.io/api/');
    photonUrl.searchParams.set('q', q);
    photonUrl.searchParams.set('limit', '8');
    photonUrl.searchParams.set('layer', 'city');
    photonUrl.searchParams.set('bbox', POLAND_BBOX);

    const response = await fetch(photonUrl.toString());
    if (!response.ok) return data({ results: [] as CityResult[] });

    const parsed = PhotonResponseSchema.safeParse(await response.json());
    if (!parsed.success) return data({ results: [] as CityResult[] });

    const results: CityResult[] = parsed.data.features
      .filter((f) => f.properties.countrycode === 'PL')
      .slice(0, 5)
      .map((f) => ({
        osmId: f.properties.osm_id,
        name: f.properties.name,
        state: f.properties.state ?? '',
        lng: f.geometry.coordinates[0],
        lat: f.geometry.coordinates[1],
      }));

    return data({ results });
  } catch (err) {
    console.error('Geocode fetch failed:', err);
    return data({ results: [] as CityResult[] });
  }
}

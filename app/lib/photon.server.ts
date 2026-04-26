import { z } from 'zod/v4';

import { logger } from './logger';

import type { CitySearchResult, DistrictSearchResult, PlaceSearchResult } from '../types/search';

const PLACE_TYPES = [
  'city',
  'town',
  'village',
  'district',
  'borough',
  'suburb',
  'neighbourhood',
  'quarter',
] as const;

const PhotonFeatureSchema = z.object({
  geometry: z.object({
    coordinates: z.tuple([z.number(), z.number()]),
  }),
  properties: z.object({
    osm_id: z.number(),
    osm_type: z.optional(z.string()),
    name: z.string(),
    type: z.optional(z.string()),
    state: z.optional(z.string()),
    city: z.optional(z.string()),
    countrycode: z.optional(z.string()),
  }),
});

const PhotonResponseSchema = z.object({
  features: z.array(PhotonFeatureSchema),
});

type PhotonFeature = z.infer<typeof PhotonFeatureSchema>;

const isCity = (t: string): boolean => t === 'city' || t === 'town' || t === 'village';
const isDistrict = (t: string): boolean =>
  t === 'district' || t === 'borough' || t === 'suburb' || t === 'neighbourhood' || t === 'quarter';

const PER_KIND_CAP = 5;

export function classifyPhotonFeatures(features: PhotonFeature[]): PlaceSearchResult[] {
  const cities: CitySearchResult[] = [];
  const districts: DistrictSearchResult[] = [];

  for (const f of features) {
    if (f.properties.countrycode !== 'PL') continue;
    const t = f.properties.type;
    if (!t) continue;

    const id = `${f.properties.osm_type ?? 'N'}${f.properties.osm_id}`;
    const lng = f.geometry.coordinates[0];
    const lat = f.geometry.coordinates[1];
    const label = f.properties.name;

    if (isCity(t) && cities.length < PER_KIND_CAP) {
      cities.push({
        kind: 'city',
        id,
        label,
        sub: f.properties.state ?? '',
        lat,
        lng,
      });
    } else if (isDistrict(t) && districts.length < PER_KIND_CAP) {
      const sub = [f.properties.city, f.properties.state].filter(Boolean).join(', ');
      districts.push({
        kind: 'district',
        id,
        label,
        sub,
        lat,
        lng,
      });
    }
  }

  return [...cities, ...districts];
}

export async function searchPhotonPlaces(q: string): Promise<PlaceSearchResult[]> {
  try {
    const photonUrl = new URL('https://photon.komoot.io/api/');
    photonUrl.searchParams.set('q', q);
    photonUrl.searchParams.set('limit', '12');
    photonUrl.searchParams.set('lang', 'default');
    for (const tag of PLACE_TYPES) {
      photonUrl.searchParams.append('osm_tag', `place:${tag}`);
    }

    const response = await fetch(photonUrl.toString());
    if (!response.ok) return [];

    const parsed = PhotonResponseSchema.safeParse(await response.json());
    if (!parsed.success) return [];

    return classifyPhotonFeatures(parsed.data.features);
  } catch (err) {
    logger.error('Geocode fetch failed', { err });
    return [];
  }
}

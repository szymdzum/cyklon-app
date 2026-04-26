import { PlacesResponseSchema, VenuesResponseSchema } from '../types/search';

import { logger } from './logger';

import type { PlaceSearchResult, VenueSearchResult } from '../types/search';

const PHOTON_CACHE_PREFIX = 'cyklon:search:photon:v2:';

function readPlacesCache(query: string): PlaceSearchResult[] | null {
  if (typeof sessionStorage === 'undefined') return null;
  const key = PHOTON_CACHE_PREFIX + query;
  const raw = sessionStorage.getItem(key);
  if (!raw) return null;
  const parsed = PlacesResponseSchema.safeParse(JSON.parse(raw));
  if (parsed.success) return parsed.data.results;
  sessionStorage.removeItem(key);
  return null;
}

function writePlacesCache(query: string, results: PlaceSearchResult[]): void {
  if (typeof sessionStorage === 'undefined') return;
  try {
    sessionStorage.setItem(PHOTON_CACHE_PREFIX + query, JSON.stringify({ results }));
  } catch {
    /* storage full / unavailable */
  }
}

export async function fetchPlaces(
  query: string,
  signal: AbortSignal,
): Promise<PlaceSearchResult[]> {
  const cached = readPlacesCache(query);
  if (cached) return cached;

  const res = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`, { signal });
  if (!res.ok) return [];

  const parsed = PlacesResponseSchema.safeParse(await res.json());
  if (!parsed.success) {
    logger.error('Geocode response shape invalid', { issues: parsed.error.issues });
    return [];
  }

  writePlacesCache(query, parsed.data.results);
  return parsed.data.results;
}

export async function fetchVenues(
  query: string,
  signal: AbortSignal,
): Promise<VenueSearchResult[]> {
  const res = await fetch(`/api/search-venues?q=${encodeURIComponent(query)}`, { signal });
  if (!res.ok) return [];

  const parsed = VenuesResponseSchema.safeParse(await res.json());
  if (!parsed.success) {
    logger.error('Venue search response shape invalid', { issues: parsed.error.issues });
    return [];
  }
  return parsed.data.results;
}

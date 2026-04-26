import { useEffect, useState } from 'react';
import { z } from 'zod/v4';

import { PlaceSearchResultSchema, VenueSearchResultSchema } from '../types/search';

import { useDebounce } from './useDebounce';

import type { SearchResult } from '../types/search';

const PHOTON_CACHE_PREFIX = 'cyklon:search:photon:v2:';

const PlacesResponseSchema = z.object({ results: z.array(PlaceSearchResultSchema) });
const VenuesResponseSchema = z.object({ results: z.array(VenueSearchResultSchema) });

async function fetchPlaces(q: string, signal: AbortSignal): Promise<SearchResult[]> {
  if (typeof sessionStorage !== 'undefined') {
    const cached = sessionStorage.getItem(PHOTON_CACHE_PREFIX + q);
    if (cached) {
      const parsed = PlacesResponseSchema.safeParse(JSON.parse(cached));
      if (parsed.success) return parsed.data.results;
      sessionStorage.removeItem(PHOTON_CACHE_PREFIX + q);
    }
  }

  const res = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`, { signal });
  if (!res.ok) return [];

  const parsed = PlacesResponseSchema.safeParse(await res.json());
  if (!parsed.success) {
    console.error('Geocode response shape invalid:', parsed.error.issues);
    return [];
  }

  if (typeof sessionStorage !== 'undefined') {
    try {
      sessionStorage.setItem(PHOTON_CACHE_PREFIX + q, JSON.stringify(parsed.data));
    } catch {
      /* storage full / unavailable */
    }
  }
  return parsed.data.results;
}

async function fetchVenues(q: string, signal: AbortSignal): Promise<SearchResult[]> {
  const res = await fetch(`/api/search-venues?q=${encodeURIComponent(q)}`, { signal });
  if (!res.ok) return [];

  const parsed = VenuesResponseSchema.safeParse(await res.json());
  if (!parsed.success) {
    console.error('Venue search response shape invalid:', parsed.error.issues);
    return [];
  }
  return parsed.data.results;
}

export function useSearch(query: string) {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const debounced = useDebounce(query.trim(), 180);

  useEffect(() => {
    if (debounced.length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    const ac = new AbortController();
    setLoading(true);

    Promise.all([fetchPlaces(debounced, ac.signal), fetchVenues(debounced, ac.signal)])
      .then(([places, venues]) => {
        if (cancelled) return;
        setResults([...places, ...venues]);
      })
      .catch((err) => {
        if (err instanceof Error && err.name === 'AbortError') return;
        console.error('Search failed:', err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
      ac.abort();
    };
  }, [debounced]);

  return { results, loading };
}

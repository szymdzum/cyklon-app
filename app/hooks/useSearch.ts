import { useEffect, useState } from 'react';

import { logger } from '../lib/logger';
import { fetchPlaces, fetchVenues } from '../lib/search-client';

import { useDebounce } from './useDebounce';

import type { SearchResult } from '../types/search';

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
        logger.error('Search failed', { err });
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

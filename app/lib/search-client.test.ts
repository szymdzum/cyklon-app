import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';

import { fetchPlaces, fetchVenues } from './search-client';

function stubSessionStorage() {
  const store = new Map<string, string>();
  vi.stubGlobal('sessionStorage', {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  });
  return store;
}

const placeResponse = {
  results: [
    {
      kind: 'city',
      id: 'N336075',
      label: 'Warszawa',
      sub: 'województwo mazowieckie',
      lat: 52.23,
      lng: 21.01,
    },
  ],
};

const venueResponse = {
  results: [
    {
      kind: 'venue',
      id: 'venue-1',
      label: 'Kawiarnia Planszowka',
      sub: 'Warszawa',
      lat: 52.23,
      lng: 21.01,
      venueType: 'cafe',
    },
  ],
};

describe('fetchPlaces', () => {
  beforeEach(() => {
    stubSessionStorage();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  test('returns parsed results on success', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(placeResponse), { status: 200 }),
    );

    const result = await fetchPlaces('Warszawa', new AbortController().signal);

    expect(result).toEqual(placeResponse.results);
  });

  test('passes the query to /api/geocode encoded', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify(placeResponse), { status: 200 }));

    await fetchPlaces('Łódź', new AbortController().signal);

    expect(fetchSpy).toHaveBeenCalledWith(
      `/api/geocode?q=${encodeURIComponent('Łódź')}`,
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
  });

  test('propagates fetch errors to the caller', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('Network error'));

    await expect(fetchPlaces('Warszawa', new AbortController().signal)).rejects.toThrow(
      'Network error',
    );
  });

  test('returns empty array on non-200', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response('Bad', { status: 500 }));

    const result = await fetchPlaces('Warszawa', new AbortController().signal);

    expect(result).toEqual([]);
  });

  test('returns empty array on invalid response shape', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ unexpected: 'shape' }), { status: 200 }),
    );

    const result = await fetchPlaces('Warszawa', new AbortController().signal);

    expect(result).toEqual([]);
  });

  test('serves repeat queries from cache without re-fetching', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify(placeResponse), { status: 200 }));

    const first = await fetchPlaces('Warszawa', new AbortController().signal);
    const second = await fetchPlaces('Warszawa', new AbortController().signal);

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(first).toEqual(placeResponse.results);
    expect(second).toEqual(placeResponse.results);
  });

  test('drops cache entry with invalid shape and refetches', async () => {
    sessionStorage.setItem(
      'cyklon:search:photon:v2:Warszawa',
      JSON.stringify({ results: [{ kind: 'unknown' }] }),
    );
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify(placeResponse), { status: 200 }));

    const result = await fetchPlaces('Warszawa', new AbortController().signal);

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(result).toEqual(placeResponse.results);
    expect(sessionStorage.getItem('cyklon:search:photon:v2:Warszawa')).not.toContain('unknown');
  });

  test('works without sessionStorage (SSR / disabled storage)', async () => {
    vi.unstubAllGlobals();
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(placeResponse), { status: 200 }),
    );

    const result = await fetchPlaces('Warszawa', new AbortController().signal);

    expect(result).toEqual(placeResponse.results);
  });
});

describe('fetchVenues', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test('returns parsed results on success', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(venueResponse), { status: 200 }),
    );

    const result = await fetchVenues('plansz', new AbortController().signal);

    expect(result).toEqual(venueResponse.results);
  });

  test('passes the query to /api/search-venues encoded', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify(venueResponse), { status: 200 }));

    await fetchVenues('Łódź', new AbortController().signal);

    expect(fetchSpy).toHaveBeenCalledWith(
      `/api/search-venues?q=${encodeURIComponent('Łódź')}`,
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
  });

  test('returns empty array on non-200', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response('Bad', { status: 500 }));

    const result = await fetchVenues('plansz', new AbortController().signal);

    expect(result).toEqual([]);
  });

  test('returns empty array on invalid response shape', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ wrong: 'shape' }), { status: 200 }),
    );

    const result = await fetchVenues('plansz', new AbortController().signal);

    expect(result).toEqual([]);
  });

  test('does not cache responses', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response(JSON.stringify(venueResponse), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(venueResponse), { status: 200 }));

    await fetchVenues('plansz', new AbortController().signal);
    await fetchVenues('plansz', new AbortController().signal);

    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });
});

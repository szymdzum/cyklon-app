import { describe, test, expect, vi } from 'vitest';

import { loader } from './api.geocode';

function makePhotonResponse(features: Record<string, unknown>[]) {
  return {
    type: 'FeatureCollection',
    features,
  };
}

function makeFeature(
  name: string,
  countrycode: string,
  coords: [number, number],
  opts: Record<string, unknown> = {},
) {
  return {
    type: 'Feature',
    geometry: { type: 'Point', coordinates: coords },
    properties: {
      osm_id: Math.floor(Math.random() * 1_000_000),
      name,
      countrycode,
      state: 'województwo mazowieckie',
      ...opts,
    },
  };
}

function makeRequest(query: string) {
  return new Request(`http://test.invalid/api/geocode?q=${encodeURIComponent(query)}`);
}

function createLoaderArgs(query: string) {
  return {
    request: makeRequest(query),
    context: {} as never,
    params: {},
    unstable_url: new URL(`http://test.invalid/api/geocode?q=${encodeURIComponent(query)}`),
    unstable_pattern: '',
  };
}

interface LoaderResult {
  data: { results: { osmId: number; name: string; state: string; lat: number; lng: number }[] };
}

describe('api/geocode loader', () => {
  test('returns empty results for query shorter than 2 characters', async () => {
    const result = (await loader(createLoaderArgs('K'))) as unknown as LoaderResult;
    expect(result.data.results).toEqual([]);
  });

  test('returns empty results for empty query', async () => {
    const result = (await loader(createLoaderArgs(''))) as unknown as LoaderResult;
    expect(result.data.results).toEqual([]);
  });

  test('returns empty results for whitespace-only query', async () => {
    const result = (await loader(createLoaderArgs('   '))) as unknown as LoaderResult;
    expect(result.data.results).toEqual([]);
  });

  test('filters out non-Polish results', async () => {
    const mockResponse = makePhotonResponse([
      makeFeature('Kraków', 'PL', [19.94, 50.06]),
      makeFeature('Krakov', 'CZ', [13.65, 50.04]),
      makeFeature('Craiova', 'RO', [23.8, 44.32]),
    ]);

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(mockResponse), { status: 200 }),
    );

    const result = (await loader(createLoaderArgs('Krak'))) as unknown as LoaderResult;

    expect(result.data.results).toHaveLength(1);
    expect(result.data.results[0].name).toBe('Kraków');

    vi.restoreAllMocks();
  });

  test('maps Photon response to CityResult shape', async () => {
    const mockResponse = makePhotonResponse([
      makeFeature('Warszawa', 'PL', [21.01, 52.23], {
        osm_id: 336075,
        state: 'województwo mazowieckie',
      }),
    ]);

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(mockResponse), { status: 200 }),
    );

    const result = (await loader(createLoaderArgs('Warszawa'))) as unknown as LoaderResult;
    const city = result.data.results[0];

    expect(city).toEqual({
      osmId: 336075,
      name: 'Warszawa',
      state: 'województwo mazowieckie',
      lng: 21.01,
      lat: 52.23,
    });

    vi.restoreAllMocks();
  });

  test('limits results to 5', async () => {
    const features = Array.from({ length: 8 }, (_, i) =>
      makeFeature(`City${i}`, 'PL', [19 + i * 0.1, 50 + i * 0.1]),
    );

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(makePhotonResponse(features)), { status: 200 }),
    );

    const result = (await loader(createLoaderArgs('City'))) as unknown as LoaderResult;
    expect(result.data.results).toHaveLength(5);

    vi.restoreAllMocks();
  });

  test('returns empty results when fetch fails', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('Network error'));

    const result = (await loader(createLoaderArgs('Kraków'))) as unknown as LoaderResult;
    expect(result.data.results).toEqual([]);

    vi.restoreAllMocks();
  });

  test('returns empty results when Photon returns non-200', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response('Rate limited', { status: 429 }),
    );

    const result = (await loader(createLoaderArgs('Kraków'))) as unknown as LoaderResult;
    expect(result.data.results).toEqual([]);

    vi.restoreAllMocks();
  });

  test('returns empty results when Photon returns invalid JSON shape', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ unexpected: 'shape' }), { status: 200 }),
    );

    const result = (await loader(createLoaderArgs('Kraków'))) as unknown as LoaderResult;
    expect(result.data.results).toEqual([]);

    vi.restoreAllMocks();
  });

  test('handles missing state field gracefully', async () => {
    const mockResponse = makePhotonResponse([
      makeFeature('Warszawa', 'PL', [21.01, 52.23], { state: undefined }),
    ]);

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(mockResponse), { status: 200 }),
    );

    const result = (await loader(createLoaderArgs('Warszawa'))) as unknown as LoaderResult;
    expect(result.data.results[0].state).toBe('');

    vi.restoreAllMocks();
  });
});

import { describe, test, expect, vi } from 'vitest';

import { classifyPhotonFeatures, loader } from './api.geocode';

import type { CitySearchResult, DistrictSearchResult } from '../types/search';

interface PhotonFeature {
  geometry: { coordinates: [number, number] };
  properties: {
    osm_id: number;
    osm_type?: string;
    name: string;
    type?: string;
    state?: string;
    city?: string;
    countrycode?: string;
  };
}

function makeFeature(
  name: string,
  countrycode: string,
  type: string,
  coords: [number, number],
  opts: Partial<PhotonFeature['properties']> = {},
): PhotonFeature {
  return {
    geometry: { coordinates: coords },
    properties: {
      osm_id: Math.floor(Math.random() * 1_000_000),
      osm_type: 'N',
      name,
      type,
      countrycode,
      state: 'województwo mazowieckie',
      ...opts,
    },
  };
}

describe('classifyPhotonFeatures', () => {
  test('drops features outside Poland', () => {
    const result = classifyPhotonFeatures([
      makeFeature('Kraków', 'PL', 'city', [19.94, 50.06]),
      makeFeature('Krakov', 'CZ', 'city', [13.65, 50.04]),
    ]);
    expect(result).toHaveLength(1);
    expect(result[0].label).toBe('Kraków');
  });

  test('drops features without a place type', () => {
    const result = classifyPhotonFeatures([
      makeFeature('Random', 'PL', '', [21.0, 52.0], { type: undefined }),
      makeFeature('Warszawa', 'PL', 'city', [21.01, 52.23]),
    ]);
    expect(result).toHaveLength(1);
    expect(result[0].label).toBe('Warszawa');
  });

  test('classifies city/town/village as kind=city', () => {
    const result = classifyPhotonFeatures([
      makeFeature('Warszawa', 'PL', 'city', [21.01, 52.23]),
      makeFeature('Pionki', 'PL', 'town', [21.4, 51.5]),
      makeFeature('Wieś', 'PL', 'village', [20.0, 52.0]),
    ]);
    expect(result.map((r) => r.kind)).toEqual(['city', 'city', 'city']);
  });

  test('classifies district/borough/suburb/neighbourhood/quarter as kind=district', () => {
    const result = classifyPhotonFeatures([
      makeFeature('Mokotów', 'PL', 'district', [21.04, 52.19], { city: 'Warszawa' }),
      makeFeature('Borough', 'PL', 'borough', [21.0, 52.0], { city: 'Warszawa' }),
      makeFeature('Suburb', 'PL', 'suburb', [21.0, 52.0], { city: 'Warszawa' }),
      makeFeature('Neighbourhood', 'PL', 'neighbourhood', [21.0, 52.0], { city: 'Warszawa' }),
      makeFeature('Quarter', 'PL', 'quarter', [21.0, 52.0], { city: 'Warszawa' }),
    ]);
    expect(result.map((r) => r.kind)).toEqual([
      'district',
      'district',
      'district',
      'district',
      'district',
    ]);
  });

  test('city sub is just the state', () => {
    const result = classifyPhotonFeatures([
      makeFeature('Warszawa', 'PL', 'city', [21.01, 52.23], {
        state: 'województwo mazowieckie',
      }),
    ]);
    expect((result[0] as CitySearchResult).sub).toBe('województwo mazowieckie');
  });

  test('district sub combines parent city and state', () => {
    const result = classifyPhotonFeatures([
      makeFeature('Mokotów', 'PL', 'district', [21.04, 52.19], {
        city: 'Warszawa',
        state: 'województwo mazowieckie',
      }),
    ]);
    expect((result[0] as DistrictSearchResult).sub).toBe('Warszawa, województwo mazowieckie');
  });

  test('returns cities before districts regardless of input order', () => {
    const result = classifyPhotonFeatures([
      makeFeature('Mokotów', 'PL', 'district', [21.04, 52.19], { city: 'Warszawa' }),
      makeFeature('Pionki', 'PL', 'town', [21.4, 51.5]),
    ]);
    expect(result.map((r) => r.kind)).toEqual(['city', 'district']);
  });

  test('caps cities and districts at 5 each', () => {
    const features = [
      ...Array.from({ length: 8 }, (_, i) =>
        makeFeature(`City${i}`, 'PL', 'city', [19 + i * 0.1, 50 + i * 0.1]),
      ),
      ...Array.from({ length: 8 }, (_, i) =>
        makeFeature(`District${i}`, 'PL', 'suburb', [21 + i * 0.1, 52 + i * 0.1], {
          city: 'Warszawa',
        }),
      ),
    ];
    const result = classifyPhotonFeatures(features);
    expect(result.filter((r) => r.kind === 'city')).toHaveLength(5);
    expect(result.filter((r) => r.kind === 'district')).toHaveLength(5);
  });

  test('builds id from osm_type prefix and osm_id', () => {
    const result = classifyPhotonFeatures([
      makeFeature('Warszawa', 'PL', 'city', [21.01, 52.23], {
        osm_id: 336075,
        osm_type: 'R',
      }),
    ]);
    expect(result[0].id).toBe('R336075');
  });

  test('falls back to N prefix when osm_type missing', () => {
    const result = classifyPhotonFeatures([
      makeFeature('Warszawa', 'PL', 'city', [21.01, 52.23], {
        osm_id: 336075,
        osm_type: undefined,
      }),
    ]);
    expect(result[0].id).toBe('N336075');
  });
});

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
  data: { results: (CitySearchResult | DistrictSearchResult)[] };
}

describe('api/geocode loader', () => {
  test('returns empty results for query shorter than 2 characters', async () => {
    const result = (await loader(createLoaderArgs('K'))) as unknown as LoaderResult;
    expect(result.data.results).toEqual([]);
  });

  test('returns empty results for whitespace-only query', async () => {
    const result = (await loader(createLoaderArgs('   '))) as unknown as LoaderResult;
    expect(result.data.results).toEqual([]);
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

  test('returns classified results on happy path', async () => {
    const photonResponse = {
      type: 'FeatureCollection',
      features: [makeFeature('Warszawa', 'PL', 'city', [21.01, 52.23])],
    };
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(photonResponse), { status: 200 }),
    );
    const result = (await loader(createLoaderArgs('Warszawa'))) as unknown as LoaderResult;
    expect(result.data.results).toHaveLength(1);
    expect(result.data.results[0].label).toBe('Warszawa');
    vi.restoreAllMocks();
  });
});

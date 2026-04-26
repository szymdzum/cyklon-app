import { describe, test, expect, vi } from 'vitest';

import { loader } from './api.geocode';

import type { PlaceSearchResult } from '../types/search';

vi.mock('../lib/photon.server', () => ({
  searchPhotonPlaces: vi.fn().mockResolvedValue([]),
}));

const { searchPhotonPlaces } = await import('../lib/photon.server');

function createLoaderArgs(query: string) {
  const url = new URL(`http://test.invalid/api/geocode?q=${encodeURIComponent(query)}`);
  return {
    request: new Request(url),
    context: {} as never,
    params: {},
    unstable_url: url,
    unstable_pattern: '',
  };
}

interface LoaderResult {
  data: { results: PlaceSearchResult[] };
}

describe('api/geocode loader', () => {
  test('returns empty results for query shorter than 2 characters without calling Photon', async () => {
    const result = (await loader(createLoaderArgs('K'))) as unknown as LoaderResult;
    expect(result.data.results).toEqual([]);
    expect(searchPhotonPlaces).not.toHaveBeenCalled();
  });

  test('returns empty results for whitespace-only query without calling Photon', async () => {
    const result = (await loader(createLoaderArgs('   '))) as unknown as LoaderResult;
    expect(result.data.results).toEqual([]);
    expect(searchPhotonPlaces).not.toHaveBeenCalled();
  });

  test('delegates to searchPhotonPlaces with the trimmed query', async () => {
    const place: PlaceSearchResult = {
      kind: 'city',
      id: 'N1',
      label: 'Warszawa',
      sub: 'województwo mazowieckie',
      lat: 52.23,
      lng: 21.01,
    };
    vi.mocked(searchPhotonPlaces).mockResolvedValueOnce([place]);

    const result = (await loader(createLoaderArgs('  Warszawa  '))) as unknown as LoaderResult;

    expect(searchPhotonPlaces).toHaveBeenCalledWith('Warszawa');
    expect(result.data.results).toEqual([place]);
  });
});

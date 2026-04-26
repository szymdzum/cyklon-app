import { describe, test, expect, vi } from 'vitest';

import { supabaseContext } from '../middleware/context';

import { loader } from './api.search-venues';

vi.mock('../lib/env.server', () => ({
  env: {
    SUPABASE_URL: 'http://localhost:54321',
    SUPABASE_ANON_KEY: 'test',
    SITE_URL: 'http://localhost:5173',
  },
}));

interface FakeRow {
  id: string;
  name: string;
  type: string;
  city: string;
  address: string;
  lat: number;
  lng: number;
}

interface FakeOpts {
  rows?: FakeRow[];
  error?: { message: string } | null;
}

function createLoaderArgs(query: string, opts: FakeOpts = {}) {
  const { rows = [], error = null } = opts;

  const contextMap = new Map<unknown, unknown>();
  const fakeSupabase = {
    rpc: vi.fn().mockResolvedValue({ data: rows, error }),
  };
  contextMap.set(supabaseContext, fakeSupabase);

  return {
    args: {
      request: new Request(`http://test.invalid/api/search-venues?q=${encodeURIComponent(query)}`),
      context: { get: (key: unknown) => contextMap.get(key) } as never,
      params: {},
      unstable_url: new URL(`http://test.invalid/api/search-venues?q=${encodeURIComponent(query)}`),
      unstable_pattern: '',
    },
    fakeSupabase,
  };
}

interface LoaderResult {
  data: {
    results: {
      kind: 'venue';
      id: string;
      label: string;
      sub: string;
      lat: number;
      lng: number;
      venueType: string;
    }[];
  };
}

const validVenue: FakeRow = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  name: 'Planszowisko',
  type: 'cafe',
  city: 'Warszawa',
  address: 'Marszałkowska 1',
  lat: 52.23,
  lng: 21.01,
};

describe('api/search-venues loader', () => {
  test('returns empty results for query shorter than 2 chars', async () => {
    const { args, fakeSupabase } = createLoaderArgs('a');
    const result = (await loader(args)) as unknown as LoaderResult;
    expect(result.data.results).toEqual([]);
    expect(fakeSupabase.rpc).not.toHaveBeenCalled();
  });

  test('returns empty results for whitespace-only query', async () => {
    const { args, fakeSupabase } = createLoaderArgs('   ');
    const result = (await loader(args)) as unknown as LoaderResult;
    expect(result.data.results).toEqual([]);
    expect(fakeSupabase.rpc).not.toHaveBeenCalled();
  });

  test('calls search_venues_by_name RPC with the trimmed query', async () => {
    const { args, fakeSupabase } = createLoaderArgs('  planszo  ', { rows: [validVenue] });
    await loader(args);
    expect(fakeSupabase.rpc).toHaveBeenCalledWith('search_venues_by_name', {
      q: 'planszo',
      max_rows: 5,
    });
  });

  test('maps DB rows to VenueSearchResult shape', async () => {
    const { args } = createLoaderArgs('plansz', { rows: [validVenue] });
    const result = (await loader(args)) as unknown as LoaderResult;
    expect(result.data.results).toHaveLength(1);
    expect(result.data.results[0]).toEqual({
      kind: 'venue',
      id: validVenue.id,
      label: 'Planszowisko',
      sub: 'Warszawa · Marszałkowska 1',
      lat: 52.23,
      lng: 21.01,
      venueType: 'cafe',
    });
  });

  test('handles empty result rows', async () => {
    const { args } = createLoaderArgs('zzzz', { rows: [] });
    const result = (await loader(args)) as unknown as LoaderResult;
    expect(result.data.results).toEqual([]);
  });

  test('returns empty results when RPC errors', async () => {
    const { args } = createLoaderArgs('plansz', {
      rows: [],
      error: { message: 'connection lost' },
    });
    const result = (await loader(args)) as unknown as LoaderResult;
    expect(result.data.results).toEqual([]);
  });

  test('returns empty results when RPC returns malformed rows', async () => {
    const { args } = createLoaderArgs('plansz', {
      rows: [{ ...validVenue, lat: 'not-a-number' as unknown as number }],
    });
    const result = (await loader(args)) as unknown as LoaderResult;
    expect(result.data.results).toEqual([]);
  });

  test('passes query through unchanged (escaping happens in SQL function)', async () => {
    const { args, fakeSupabase } = createLoaderArgs('100%', { rows: [] });
    await loader(args);
    expect(fakeSupabase.rpc).toHaveBeenCalledWith('search_venues_by_name', {
      q: '100%',
      max_rows: 5,
    });
  });
});

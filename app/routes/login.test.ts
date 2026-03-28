import { describe, test, expect, vi } from 'vitest';

import { supabaseContext, userContext } from '../middleware/context';

import { loader } from './login';

vi.mock('../lib/env.server', () => ({
  env: {
    SUPABASE_URL: 'http://localhost:54321',
    SUPABASE_ANON_KEY: 'test',
    SITE_URL: 'http://localhost:5173',
  },
}));

function makeContext(sessionUser: unknown, getUserResult: unknown) {
  const contextMap = new Map<unknown, unknown>();

  const fakeSupabase = {
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user: getUserResult } }),
    },
  };

  return {
    get(key: unknown) {
      if (!contextMap.has(key)) {
        // First call returns supabase, second returns user
        // We rely on import order: supabaseContext, userContext
        return undefined;
      }
      return contextMap.get(key);
    },
    set: vi.fn(),
    fakeSupabase,
    init(supabaseCtx: unknown, userCtx: unknown) {
      contextMap.set(supabaseCtx, fakeSupabase);
      contextMap.set(userCtx, sessionUser);
    },
  };
}

function createLoaderArgs(sessionUser: unknown, getUserResult: unknown, url = '/login') {
  const ctx = makeContext(sessionUser, getUserResult);
  ctx.init(supabaseContext, userContext);

  return {
    request: new Request(`http://test.invalid${url}`),
    context: ctx as never,
    params: {},
    unstable_url: new URL(`http://test.invalid${url}`),
    unstable_pattern: '',
  };
}

describe('login loader', () => {
  test('redirects to / when user is fully authenticated', async () => {
    const verifiedUser = { id: 'user-1', email: 'test@example.com' };

    const args = createLoaderArgs(verifiedUser, verifiedUser);

    try {
      await loader(args);
      expect.unreachable('loader should have thrown a redirect');
    } catch (thrown) {
      const response = thrown as Response;
      expect(response.status).toBe(302);
      expect(response.headers.get('Location')).toBe('/');
    }
  });

  test('shows login page when session is stale (getUser returns null)', async () => {
    const staleUser = { id: 'user-1', email: 'test@example.com' };

    const args = createLoaderArgs(staleUser, null);
    const result = await loader(args);

    expect(result).toEqual({ redirectTo: '/' });
  });

  test('shows login page when no session exists', async () => {
    const args = createLoaderArgs(null, null);
    const result = await loader(args);

    expect(result).toEqual({ redirectTo: '/' });
  });

  test('preserves redirectTo param', async () => {
    const args = createLoaderArgs(null, null, '/login?redirectTo=/profile');
    const result = await loader(args);

    expect(result).toEqual({ redirectTo: '/profile' });
  });
});

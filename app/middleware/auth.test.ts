import { describe, test, expect, vi } from 'vitest';

import { requireUser } from './auth';
import { supabaseContext, userContext } from './context';

function createMiddlewareArgs(sessionUser: unknown, getUserResult: unknown, url = '/profile') {
  const contextMap = new Map<unknown, unknown>();
  const fakeSupabase = {
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user: getUserResult } }),
    },
  };
  contextMap.set(supabaseContext, fakeSupabase);
  contextMap.set(userContext, sessionUser);

  const context = {
    get: (key: unknown) => contextMap.get(key),
    set: vi.fn(),
  };

  const next = vi.fn().mockResolvedValue(new Response());

  return {
    args: {
      request: new Request(`http://test.invalid${url}`),
      context: context as never,
      params: {},
      unstable_url: new URL(`http://test.invalid${url}`),
      unstable_pattern: '',
    },
    next,
    context,
    fakeSupabase,
  };
}

describe('requireUser middleware', () => {
  test('redirects to /login when no session user exists', async () => {
    const { args, next } = createMiddlewareArgs(null, null);

    try {
      await requireUser(args, next);
      expect.unreachable('should have thrown a redirect');
    } catch (thrown) {
      const response = thrown as Response;
      expect(response.status).toBe(302);
      expect(response.headers.get('Location')).toBe('/login?redirectTo=%2Fprofile');
    }

    expect(next).not.toHaveBeenCalled();
  });

  test('redirects to /login when session exists but getUser fails', async () => {
    const staleUser = { id: 'user-1', email: 'test@example.com' };
    const { args, next } = createMiddlewareArgs(staleUser, null);

    try {
      await requireUser(args, next);
      expect.unreachable('should have thrown a redirect');
    } catch (thrown) {
      const response = thrown as Response;
      expect(response.status).toBe(302);
      expect(response.headers.get('Location')).toBe('/login?redirectTo=%2Fprofile');
    }

    expect(next).not.toHaveBeenCalled();
  });

  test('preserves current path in redirectTo param', async () => {
    const { args, next } = createMiddlewareArgs(null, null, '/event/new');

    try {
      await requireUser(args, next);
      expect.unreachable('should have thrown a redirect');
    } catch (thrown) {
      const response = thrown as Response;
      expect(response.headers.get('Location')).toBe('/login?redirectTo=%2Fevent%2Fnew');
    }

    expect(next).not.toHaveBeenCalled();
  });

  test('calls next when user is fully verified', async () => {
    const verifiedUser = { id: 'user-1', email: 'test@example.com' };
    const { args, next, context } = createMiddlewareArgs(verifiedUser, verifiedUser);

    await requireUser(args, next);

    expect(next).toHaveBeenCalled();
    expect(context.set).toHaveBeenCalledWith(userContext, verifiedUser);
  });
});

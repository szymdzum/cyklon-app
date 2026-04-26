import { describe, test, expect, vi } from 'vitest';

import { supabaseContext, userContext } from '../middleware/context';

import { action } from './api.event-join';

vi.mock('../lib/env.server', () => ({
  env: {
    SUPABASE_URL: 'http://localhost:54321',
    SUPABASE_ANON_KEY: 'test',
    SITE_URL: 'http://localhost:5173',
  },
}));

const validUser = { id: '550e8400-e29b-41d4-a716-446655440000', email: 'test@example.com' };
const validEventId = '770e8400-e29b-41d4-a716-446655440000';

function makeFormRequest(fields: Record<string, string>) {
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) form.append(k, v);
  return new Request('http://test.invalid/api/event-join', { method: 'POST', body: form });
}

interface FakeOpts {
  profileExists?: boolean;
  joinStatus?: string | null;
  joinError?: { message: string } | null;
  leaveError?: { message: string } | null;
}

function createActionArgs(user: unknown, fields: Record<string, string>, opts: FakeOpts = {}) {
  const {
    profileExists = true,
    joinStatus = 'success',
    joinError = null,
    leaveError = null,
  } = opts;

  const contextMap = new Map<unknown, unknown>();
  const fakeSupabase = {
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({
            data: profileExists ? { id: (user as { id: string })?.id } : null,
          }),
        }),
      }),
      delete: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          eq: vi.fn().mockResolvedValue({ error: leaveError }),
        }),
      }),
    }),
    rpc: vi.fn().mockResolvedValue({ data: joinStatus, error: joinError }),
  };

  contextMap.set(supabaseContext, fakeSupabase);
  contextMap.set(userContext, user);

  return {
    args: {
      request: makeFormRequest(fields),
      context: { get: (key: unknown) => contextMap.get(key) } as never,
      params: {},
      unstable_url: new URL('http://test.invalid/api/event-join'),
      unstable_pattern: '',
    },
    fakeSupabase,
  };
}

interface ActionResult {
  data: Record<string, unknown>;
  init?: { status?: number };
}

function statusOf(result: ActionResult) {
  return result.init?.status ?? 200;
}

async function runAction(args: Parameters<typeof action>[0]): Promise<ActionResult> {
  try {
    return (await action(args)) as unknown as ActionResult;
  } catch (thrown) {
    return thrown as ActionResult;
  }
}

const validJoin = { eventId: validEventId, intent: 'join' };
const validLeave = { eventId: validEventId, intent: 'leave' };

describe('api/event-join action — auth & validation', () => {
  test('401 when user is not authenticated', async () => {
    const { args } = createActionArgs(null, validJoin);
    const result = await runAction(args);
    expect(statusOf(result)).toBe(401);
    expect(result.data.error).toBe('Unauthorized');
  });

  test('403 when user has no profile', async () => {
    const { args } = createActionArgs(validUser, validJoin, { profileExists: false });
    const result = await runAction(args);
    expect(statusOf(result)).toBe(403);
    expect(result.data.error).toBe('Profile required');
  });

  test('400 when intent is not join/leave', async () => {
    const { args } = createActionArgs(validUser, { eventId: validEventId, intent: 'maybe' });
    const result = await runAction(args);
    expect(statusOf(result)).toBe(400);
  });

  test('400 when eventId is not a UUID', async () => {
    const { args } = createActionArgs(validUser, { eventId: 'not-a-uuid', intent: 'join' });
    const result = await runAction(args);
    expect(statusOf(result)).toBe(400);
  });
});

describe('api/event-join action — join path', () => {
  test('returns ok on success status', async () => {
    const { args } = createActionArgs(validUser, validJoin, { joinStatus: 'success' });
    const result = await runAction(args);
    expect(statusOf(result)).toBe(200);
    expect(result.data).toEqual({ ok: true });
  });

  test.each([
    ['not_found', 404, 'Event not found'],
    ['not_open', 400, 'Event is not open'],
    ['is_host', 400, 'Host cannot join own event'],
    ['full', 400, 'Event is full'],
  ])('maps status %s to %i with the right message', async (rpcStatus, httpStatus, message) => {
    const { args } = createActionArgs(validUser, validJoin, { joinStatus: rpcStatus });
    const result = await runAction(args);
    expect(statusOf(result)).toBe(httpStatus);
    expect(result.data.error).toBe(message);
  });

  test('returns 500 on RPC error', async () => {
    const { args } = createActionArgs(validUser, validJoin, {
      joinStatus: null,
      joinError: { message: 'DB down' },
    });
    const result = await runAction(args);
    expect(statusOf(result)).toBe(500);
    expect(result.data.error).toBe('DB down');
  });

  test('falls back to a generic 500 on unknown status code', async () => {
    const { args } = createActionArgs(validUser, validJoin, { joinStatus: 'wat' });
    const result = await runAction(args);
    expect(statusOf(result)).toBe(500);
  });

  test('passes the eventId through to the join_event RPC', async () => {
    const { args, fakeSupabase } = createActionArgs(validUser, validJoin);
    await runAction(args);
    expect(fakeSupabase.rpc).toHaveBeenCalledWith('join_event', {
      p_event_id: validEventId,
    });
  });
});

describe('api/event-join action — leave path', () => {
  test('returns ok on successful leave', async () => {
    const { args } = createActionArgs(validUser, validLeave);
    const result = await runAction(args);
    expect(statusOf(result)).toBe(200);
    expect(result.data).toEqual({ ok: true });
  });

  test('returns 500 when delete fails', async () => {
    const { args } = createActionArgs(validUser, validLeave, {
      leaveError: { message: 'cannot delete' },
    });
    const result = await runAction(args);
    expect(statusOf(result)).toBe(500);
    expect(result.data.error).toBe('cannot delete');
  });

  test('does not call the join_event RPC on leave', async () => {
    const { args, fakeSupabase } = createActionArgs(validUser, validLeave);
    await runAction(args);
    expect(fakeSupabase.rpc).not.toHaveBeenCalled();
  });
});

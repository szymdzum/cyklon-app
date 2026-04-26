import { describe, test, expect, vi } from 'vitest';

import { supabaseContext, userContext } from '../middleware/context';

import { action } from './api.event-delete';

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
  return new Request('http://test.invalid/api/event-delete', { method: 'POST', body: form });
}

interface FakeOpts {
  deleteStatus?: string | null;
  deleteError?: { message: string } | null;
}

function createActionArgs(user: unknown, fields: Record<string, string>, opts: FakeOpts = {}) {
  const { deleteStatus = 'success', deleteError = null } = opts;

  const contextMap = new Map<unknown, unknown>();
  const fakeSupabase = {
    rpc: vi.fn().mockResolvedValue({ data: deleteStatus, error: deleteError }),
  };

  contextMap.set(supabaseContext, fakeSupabase);
  contextMap.set(userContext, user);

  return {
    args: {
      request: makeFormRequest(fields),
      context: { get: (key: unknown) => contextMap.get(key) } as never,
      params: {},
      unstable_url: new URL('http://test.invalid/api/event-delete'),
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

const validBody = { eventId: validEventId };

describe('api/event-delete action', () => {
  test('401 when user is not authenticated', async () => {
    const { args } = createActionArgs(null, validBody);
    const result = await runAction(args);
    expect(statusOf(result)).toBe(401);
    expect(result.data.error).toBe('Unauthorized');
  });

  test('400 when eventId is not a UUID', async () => {
    const { args } = createActionArgs(validUser, { eventId: 'nope' });
    const result = await runAction(args);
    expect(statusOf(result)).toBe(400);
  });

  test('returns ok on success status', async () => {
    const { args } = createActionArgs(validUser, validBody);
    const result = await runAction(args);
    expect(statusOf(result)).toBe(200);
    expect(result.data).toEqual({ ok: true });
  });

  test.each([
    ['unauthorized', 401, 'Unauthorized'],
    ['not_found', 404, 'Event not found'],
    ['not_host', 403, 'Not the host'],
  ])('maps status %s to %i with the right message', async (rpcStatus, httpStatus, message) => {
    const { args } = createActionArgs(validUser, validBody, { deleteStatus: rpcStatus });
    const result = await runAction(args);
    expect(statusOf(result)).toBe(httpStatus);
    expect(result.data.error).toBe(message);
  });

  test('falls back to a generic 500 on unknown status code', async () => {
    const { args } = createActionArgs(validUser, validBody, { deleteStatus: 'wat' });
    const result = await runAction(args);
    expect(statusOf(result)).toBe(500);
  });

  test('returns 500 on RPC error', async () => {
    const { args } = createActionArgs(validUser, validBody, {
      deleteStatus: null,
      deleteError: { message: 'DB down' },
    });
    const result = await runAction(args);
    expect(statusOf(result)).toBe(500);
    expect(result.data.error).toBe('DB down');
  });

  test('passes the eventId through to the delete_event RPC', async () => {
    const { args, fakeSupabase } = createActionArgs(validUser, validBody);
    await runAction(args);
    expect(fakeSupabase.rpc).toHaveBeenCalledWith('delete_event', {
      p_event_id: validEventId,
    });
  });
});

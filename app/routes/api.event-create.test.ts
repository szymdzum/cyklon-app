import { describe, test, expect, vi } from 'vitest';

import { supabaseContext, userContext } from '../middleware/context';

import { action } from './api.event-create';

const validUser = { id: '550e8400-e29b-41d4-a716-446655440000', email: 'test@example.com' };

const validFormData = {
  title: 'Friday Gloomhaven',
  type: 'open-table',
  lng: '19.94',
  lat: '50.06',
  date: '2026-04-01',
  start_time: '18:00',
  min_players: '2',
  max_players: '4',
  experience: 'any',
};

function makeFormRequest(fields: Record<string, string>) {
  const form = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    form.append(key, value);
  }
  return new Request('http://test.invalid/api/event-create', { method: 'POST', body: form });
}

interface FakeSupabaseOpts {
  profileExists?: boolean;
  insertResult?: { id: string } | null;
  insertError?: { message: string } | null;
}

function createActionArgs(
  user: unknown,
  opts: FakeSupabaseOpts = {},
  formFields: Record<string, string> = validFormData,
) {
  const { profileExists = true, insertResult = { id: 'new-event-id' }, insertError = null } = opts;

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
      insert: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({
            data: insertResult,
            error: insertError,
          }),
        }),
      }),
    }),
  };

  contextMap.set(supabaseContext, fakeSupabase);
  contextMap.set(userContext, user);

  return {
    args: {
      request: makeFormRequest(formFields),
      context: { get: (key: unknown) => contextMap.get(key) } as never,
      params: {},
      unstable_url: new URL('http://test.invalid/api/event-create'),
      unstable_pattern: '',
    },
    fakeSupabase,
  };
}

interface ActionResult {
  type: string;
  data: Record<string, unknown>;
  init?: { status?: number };
}

function statusOf(result: ActionResult) {
  return result.init?.status ?? 200;
}

describe('api/event-create action', () => {
  test('returns 401 when user is not authenticated', async () => {
    const { args } = createActionArgs(null);
    const result = (await action(args)) as unknown as ActionResult;

    expect(statusOf(result)).toBe(401);
    expect(result.data).toEqual({ ok: false, error: 'Unauthorized' });
  });

  test('returns 403 when user has no profile', async () => {
    const { args } = createActionArgs(validUser, { profileExists: false });
    const result = (await action(args)) as unknown as ActionResult;

    expect(statusOf(result)).toBe(403);
    expect(result.data.error).toBe('Profile required');
    expect(result.data.redirect).toBe('/profile');
  });

  test('returns 400 for invalid form data', async () => {
    const { args } = createActionArgs(validUser, {}, { title: '' });
    const result = (await action(args)) as unknown as ActionResult;

    expect(statusOf(result)).toBe(400);
    expect(result.data.error).toBeDefined();
  });

  test('returns 400 for invalid coordinates', async () => {
    const { args } = createActionArgs(validUser, {}, { ...validFormData, lat: '999' });
    const result = (await action(args)) as unknown as ActionResult;

    expect(statusOf(result)).toBe(400);
  });

  test('returns 400 for invalid date format', async () => {
    const { args } = createActionArgs(validUser, {}, { ...validFormData, date: 'tomorrow' });
    const result = (await action(args)) as unknown as ActionResult;

    expect(statusOf(result)).toBe(400);
  });

  test('returns 400 for invalid time format', async () => {
    const { args } = createActionArgs(validUser, {}, { ...validFormData, start_time: '6pm' });
    const result = (await action(args)) as unknown as ActionResult;

    expect(statusOf(result)).toBe(400);
  });

  test('returns success with eventId on valid submission', async () => {
    const { args } = createActionArgs(validUser);
    const result = (await action(args)) as unknown as ActionResult;

    expect(statusOf(result)).toBe(200);
    expect(result.data).toEqual({ ok: true, eventId: 'new-event-id' });
  });

  test('accepts optional fields as empty strings', async () => {
    const { args } = createActionArgs(
      validUser,
      {},
      {
        ...validFormData,
        venue_id: '',
        custom_location: '',
        description: '',
      },
    );
    const result = (await action(args)) as unknown as ActionResult;

    expect(statusOf(result)).toBe(200);
  });

  test('returns 500 when database insert fails', async () => {
    const { args } = createActionArgs(validUser, {
      insertResult: null,
      insertError: { message: 'DB connection failed' },
    });
    const result = (await action(args)) as unknown as ActionResult;

    expect(statusOf(result)).toBe(500);
    expect(result.data).toEqual({ ok: false, error: 'DB connection failed' });
  });
});

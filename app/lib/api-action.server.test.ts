import { describe, test, expect, vi } from 'vitest';
import { z } from 'zod/v4';

import {
  actionError,
  actionSuccess,
  parseForm,
  requireApiUser,
  requireProfile,
} from './api-action.server';

import type { TypedSupabaseClient } from '../middleware/context';
import type { User } from '@supabase/supabase-js';

interface DataResponse {
  data: Record<string, unknown>;
  init?: { status?: number };
}

const validUser = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  email: 'kumak@example.com',
} as unknown as User;

describe('actionSuccess', () => {
  test('returns ok=true with no payload', () => {
    const result = actionSuccess() as unknown as DataResponse;
    expect(result.data).toEqual({ ok: true });
  });

  test('spreads payload onto the response', () => {
    const result = actionSuccess({ eventId: 'abc', count: 3 }) as unknown as DataResponse;
    expect(result.data).toEqual({ ok: true, eventId: 'abc', count: 3 });
  });
});

describe('actionError', () => {
  test('returns ok=false with the message and 400 status by default', () => {
    const result = actionError('Bad thing') as unknown as DataResponse;
    expect(result.data).toEqual({ ok: false, error: 'Bad thing' });
    expect(result.init?.status).toBe(400);
  });

  test('respects an explicit status', () => {
    const result = actionError('Forbidden', { status: 403 }) as unknown as DataResponse;
    expect(result.init?.status).toBe(403);
  });

  test('includes redirect when supplied', () => {
    const result = actionError('Profile required', {
      status: 403,
      redirect: '/profile',
    }) as unknown as DataResponse;
    expect(result.data).toEqual({
      ok: false,
      error: 'Profile required',
      redirect: '/profile',
    });
  });

  test('omits redirect key when not supplied', () => {
    const result = actionError('Boom', { status: 500 }) as unknown as DataResponse;
    expect(result.data).not.toHaveProperty('redirect');
  });
});

describe('requireApiUser', () => {
  test('returns the user when present', () => {
    expect(requireApiUser(validUser)).toBe(validUser);
  });

  test('throws a 401 actionError when null', () => {
    try {
      requireApiUser(null);
      expect.unreachable('should have thrown');
    } catch (thrown) {
      const r = thrown as DataResponse;
      expect(r.init?.status).toBe(401);
      expect(r.data).toEqual({ ok: false, error: 'Unauthorized' });
    }
  });
});

describe('parseForm', () => {
  const schema = z.object({
    title: z.string().min(1),
    count: z.coerce.number().int().min(1),
  });

  function makeRequest(fields: Record<string, string>) {
    const form = new FormData();
    for (const [k, v] of Object.entries(fields)) form.append(k, v);
    return new Request('http://test.invalid/x', { method: 'POST', body: form });
  }

  test('returns parsed data on valid input', async () => {
    const request = makeRequest({ title: 'hello', count: '3' });
    const result = await parseForm(request, schema);
    expect(result).toEqual({ title: 'hello', count: 3 });
  });

  test('throws a 400 actionError when validation fails', async () => {
    const request = makeRequest({ title: '', count: '0' });
    try {
      await parseForm(request, schema);
      expect.unreachable('should have thrown');
    } catch (thrown) {
      const r = thrown as DataResponse;
      expect(r.init?.status).toBe(400);
      expect(r.data.ok).toBe(false);
      expect(r.data.error).toBeDefined();
    }
  });

  test('coerces numeric strings via the schema', async () => {
    const request = makeRequest({ title: 'x', count: '42' });
    const result = await parseForm(request, schema);
    expect(result.count).toBe(42);
  });
});

describe('requireProfile', () => {
  function fakeSupabase(profileExists: boolean): TypedSupabaseClient {
    return {
      from: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: profileExists ? { id: validUser.id } : null,
            }),
          }),
        }),
      }),
    } as unknown as TypedSupabaseClient;
  }

  test('returns the profile row when it exists', async () => {
    const profile = await requireProfile(fakeSupabase(true), validUser.id);
    expect(profile).toEqual({ id: validUser.id });
  });

  test('throws a 403 actionError with redirect when missing', async () => {
    try {
      await requireProfile(fakeSupabase(false), validUser.id);
      expect.unreachable('should have thrown');
    } catch (thrown) {
      const r = thrown as DataResponse;
      expect(r.init?.status).toBe(403);
      expect(r.data).toEqual({
        ok: false,
        error: 'Profile required',
        redirect: '/profile',
      });
    }
  });
});

import { describe, test, expect, vi } from 'vitest';

import { requireApiUser, requireProfile } from './auth.server';

import type { TypedSupabaseClient } from './supabase.server';
import type { User } from '@supabase/supabase-js';

interface DataResponse {
  data: Record<string, unknown>;
  init?: { status?: number };
}

const validUser = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  email: 'kumak@example.com',
} as unknown as User;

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

  test('throws a 403 with redirect=/profile when missing', async () => {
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

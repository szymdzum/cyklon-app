import { describe, test, expect } from 'vitest';

import { ProfileSchema } from './profile';

const validProfile = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  username: 'kumak',
  city: 'Krakow',
  bgg_username: null,
  contact_method: null,
  contact_label: null,
  created_at: '2025-01-01T00:00:00Z',
};

describe('ProfileSchema', () => {
  test('accepts valid profile', () => {
    expect(ProfileSchema.safeParse(validProfile).success).toBe(true);
  });

  test('accepts all optional fields filled', () => {
    const result = ProfileSchema.safeParse({
      ...validProfile,
      bgg_username: 'kumak_bgg',
      contact_method: 'discord',
      contact_label: 'kumak#1234',
    });
    expect(result.success).toBe(true);
  });

  test('rejects invalid UUID', () => {
    expect(ProfileSchema.safeParse({ ...validProfile, id: 'bad' }).success).toBe(false);
  });

  test('rejects missing required fields', () => {
    const { username: _, ...missing } = validProfile;
    expect(ProfileSchema.safeParse(missing).success).toBe(false);
  });
});

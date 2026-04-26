import { describe, test, expect } from 'vitest';

import { ProfileFormSchema, ProfileSchema } from './profile';

const validProfile = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  username: 'kumak',
  city: 'Krakow',
  bgg_username: null,
  created_at: '2025-01-01T00:00:00Z',
};

describe('ProfileSchema', () => {
  test('accepts valid profile', () => {
    expect(ProfileSchema.safeParse(validProfile).success).toBe(true);
  });

  test('accepts populated bgg_username', () => {
    const result = ProfileSchema.safeParse({ ...validProfile, bgg_username: 'kumak_bgg' });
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

describe('ProfileFormSchema', () => {
  const validForm = {
    username: 'kumak',
    city: 'Krakow',
    bgg_username: '',
  };

  test('accepts form with empty bgg_username (transforms to null)', () => {
    const result = ProfileFormSchema.safeParse(validForm);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.bgg_username).toBeNull();
    }
  });

  test('accepts form with populated bgg_username', () => {
    const result = ProfileFormSchema.safeParse({ ...validForm, bgg_username: 'kumak_bgg' });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.bgg_username).toBe('kumak_bgg');
    }
  });

  test('rejects empty username', () => {
    expect(ProfileFormSchema.safeParse({ ...validForm, username: '' }).success).toBe(false);
  });

  test('rejects empty city', () => {
    expect(ProfileFormSchema.safeParse({ ...validForm, city: '' }).success).toBe(false);
  });

  test('rejects username over 50 chars', () => {
    const long = 'x'.repeat(51);
    expect(ProfileFormSchema.safeParse({ ...validForm, username: long }).success).toBe(false);
  });

  test('rejects city over 100 chars', () => {
    const long = 'x'.repeat(101);
    expect(ProfileFormSchema.safeParse({ ...validForm, city: long }).success).toBe(false);
  });
});

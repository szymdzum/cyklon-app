import { describe, test, expect } from 'vitest';

import { VenueSchema, VenueDetailSchema, VenueOptionSchema, VENUE_TYPES } from './venue';

const validVenue = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  name: 'Planszowisko',
  type: 'cafe' as const,
  city: 'Krakow',
  address: 'ul. Florianska 1',
  lng: 19.94,
  lat: 50.06,
  description: null,
  website: null,
};

describe('VenueSchema', () => {
  test('accepts valid venue data', () => {
    const result = VenueSchema.safeParse(validVenue);
    expect(result.success).toBe(true);
  });

  test('accepts all venue types', () => {
    for (const type of VENUE_TYPES) {
      const result = VenueSchema.safeParse({ ...validVenue, type });
      expect(result.success).toBe(true);
    }
  });

  test('rejects unknown venue type', () => {
    const result = VenueSchema.safeParse({ ...validVenue, type: 'restaurant' });
    expect(result.success).toBe(false);
  });

  test('rejects invalid UUID', () => {
    const result = VenueSchema.safeParse({ ...validVenue, id: 'bad-id' });
    expect(result.success).toBe(false);
  });

  test('accepts nullable description and website', () => {
    const withValues = VenueSchema.safeParse({
      ...validVenue,
      description: 'Great place',
      website: 'https://example.com',
    });
    expect(withValues.success).toBe(true);
  });
});

describe('VenueDetailSchema', () => {
  test('accepts full venue detail', () => {
    const result = VenueDetailSchema.safeParse({
      ...validVenue,
      phone: '+48 123 456 789',
      opening_hours: 'Mon-Fri 10-22',
      game_library_size: 250,
      photo_url: 'https://example.com/photo.jpg',
      source: 'manual',
      created_at: '2025-01-01T00:00:00Z',
    });
    expect(result.success).toBe(true);
  });

  test('accepts nullable detail fields', () => {
    const result = VenueDetailSchema.safeParse({
      ...validVenue,
      phone: null,
      opening_hours: null,
      game_library_size: null,
      photo_url: null,
      source: 'manual',
      created_at: '2025-01-01T00:00:00Z',
    });
    expect(result.success).toBe(true);
  });
});

describe('VenueOptionSchema', () => {
  test('accepts minimal venue option', () => {
    const result = VenueOptionSchema.safeParse({
      id: '550e8400-e29b-41d4-a716-446655440000',
      name: 'Planszowisko',
      city: 'Krakow',
    });
    expect(result.success).toBe(true);
  });
});

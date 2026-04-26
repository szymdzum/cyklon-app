import { describe, test, expect } from 'vitest';

import { EventSchema, GameSchema, EVENT_TYPES, EVENT_STATUSES, EXPERIENCE_LEVELS } from './event';

const validGame = {
  bgg_id: 174430,
  name: 'Gloomhaven',
  image_url: 'https://example.com/game.jpg',
  min_players: 1,
  max_players: 4,
  weight: 3.86,
  playing_time: 120,
};

const validEvent = {
  id: '550e8400-e29b-41d4-a716-446655440000',
  type: 'open-table' as const,
  title: 'Friday Gloomhaven',
  host_id: '660e8400-e29b-41d4-a716-446655440000',
  host_username: 'kumak',
  venue_id: '770e8400-e29b-41d4-a716-446655440000',
  venue_name: 'Planszowisko',
  custom_location: null,
  lng: 19.94,
  lat: 50.06,
  date: '2026-04-01',
  start_time: '18:00',
  end_time: '22:00',
  games: [validGame],
  min_players: 2,
  max_players: 4,
  status: 'open' as const,
  experience: 'any' as const,
  description: null,
  confirmed_count: 1,
  is_attending: false,
  created_at: '2026-03-28T10:00:00Z',
};

describe('GameSchema', () => {
  test('accepts valid game data', () => {
    expect(GameSchema.safeParse(validGame).success).toBe(true);
  });

  test('accepts nullable fields', () => {
    const result = GameSchema.safeParse({
      ...validGame,
      image_url: null,
      weight: null,
      playing_time: null,
    });
    expect(result.success).toBe(true);
  });
});

describe('EventSchema', () => {
  test('accepts valid event data', () => {
    expect(EventSchema.safeParse(validEvent).success).toBe(true);
  });

  test('accepts all event types', () => {
    for (const type of EVENT_TYPES) {
      expect(EventSchema.safeParse({ ...validEvent, type }).success).toBe(true);
    }
  });

  test('accepts all statuses', () => {
    for (const status of EVENT_STATUSES) {
      expect(EventSchema.safeParse({ ...validEvent, status }).success).toBe(true);
    }
  });

  test('accepts all experience levels', () => {
    for (const experience of EXPERIENCE_LEVELS) {
      expect(EventSchema.safeParse({ ...validEvent, experience }).success).toBe(true);
    }
  });

  test('accepts null experience', () => {
    expect(EventSchema.safeParse({ ...validEvent, experience: null }).success).toBe(true);
  });

  test('accepts empty games array', () => {
    expect(EventSchema.safeParse({ ...validEvent, games: [] }).success).toBe(true);
  });

  test('accepts nullable venue and location fields', () => {
    const result = EventSchema.safeParse({
      ...validEvent,
      venue_id: null,
      venue_name: null,
      custom_location: 'My apartment',
      end_time: null,
    });
    expect(result.success).toBe(true);
  });

  test('rejects invalid event type', () => {
    expect(EventSchema.safeParse({ ...validEvent, type: 'tournament' }).success).toBe(false);
  });

  test('rejects invalid UUID fields', () => {
    expect(EventSchema.safeParse({ ...validEvent, id: 'bad' }).success).toBe(false);
    expect(EventSchema.safeParse({ ...validEvent, host_id: 'bad' }).success).toBe(false);
  });
});

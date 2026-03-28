import { describe, test, expect } from 'vitest';

import { UUID_RE } from './constants';

describe('UUID_RE', () => {
  test('matches valid v4 UUIDs', () => {
    expect(UUID_RE.test('550e8400-e29b-41d4-a716-446655440000')).toBe(true);
    expect(UUID_RE.test('6ba7b810-9dad-11d1-80b4-00c04fd430c8')).toBe(true);
  });

  test('matches uppercase UUIDs', () => {
    expect(UUID_RE.test('550E8400-E29B-41D4-A716-446655440000')).toBe(true);
  });

  test('rejects invalid formats', () => {
    expect(UUID_RE.test('not-a-uuid')).toBe(false);
    expect(UUID_RE.test('550e8400e29b41d4a716446655440000')).toBe(false);
    expect(UUID_RE.test('550e8400-e29b-41d4-a716')).toBe(false);
    expect(UUID_RE.test('')).toBe(false);
  });

  test('rejects UUIDs with extra characters', () => {
    expect(UUID_RE.test(' 550e8400-e29b-41d4-a716-446655440000')).toBe(false);
    expect(UUID_RE.test('550e8400-e29b-41d4-a716-446655440000 ')).toBe(false);
  });
});

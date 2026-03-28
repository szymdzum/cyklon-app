import { describe, test, expect } from 'vitest';

import { safeHostname } from './url';

describe('safeHostname', () => {
  test('extracts hostname from valid URLs', () => {
    expect(safeHostname('https://boardgamegeek.com/game/123')).toBe('boardgamegeek.com');
    expect(safeHostname('http://example.com')).toBe('example.com');
    expect(safeHostname('https://sub.domain.pl/path')).toBe('sub.domain.pl');
  });

  test('returns original string for invalid URLs', () => {
    expect(safeHostname('not-a-url')).toBe('not-a-url');
    expect(safeHostname('')).toBe('');
  });
});

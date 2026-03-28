import { describe, test, expect } from 'vitest';

import { safeRedirectPath } from './redirect';

describe('safeRedirectPath', () => {
  test('returns valid relative paths unchanged', () => {
    expect(safeRedirectPath('/profile')).toBe('/profile');
    expect(safeRedirectPath('/event/new')).toBe('/event/new');
    expect(safeRedirectPath('/')).toBe('/');
  });

  test('rejects null and empty strings', () => {
    expect(safeRedirectPath(null)).toBe('/');
    expect(safeRedirectPath('')).toBe('/');
  });

  test('rejects paths not starting with /', () => {
    expect(safeRedirectPath('http://evil.com')).toBe('/');
    expect(safeRedirectPath('profile')).toBe('/');
  });

  test('rejects protocol-relative URLs (open redirect)', () => {
    expect(safeRedirectPath('//evil.com')).toBe('/');
    expect(safeRedirectPath('//evil.com/steal')).toBe('/');
  });

  test('uses custom fallback when provided', () => {
    expect(safeRedirectPath(null, '/home')).toBe('/home');
    expect(safeRedirectPath('//evil.com', '/home')).toBe('/home');
  });
});

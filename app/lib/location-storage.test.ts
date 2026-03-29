import { describe, test, expect, beforeEach, vi } from 'vitest';

import { getSavedLocation, saveLocation, clearSavedLocation } from './location-storage';

import type { CityResult } from '../types/geo';

const fakeStorage = new Map<string, string>();

vi.stubGlobal('window', globalThis);
vi.stubGlobal('localStorage', {
  getItem: (key: string) => fakeStorage.get(key) ?? null,
  setItem: (key: string, value: string) => fakeStorage.set(key, value),
  removeItem: (key: string) => fakeStorage.delete(key),
});

const validCity: CityResult = {
  osmId: 336075,
  name: 'Warszawa',
  state: 'województwo mazowieckie',
  lat: 52.23,
  lng: 21.01,
};

describe('location-storage', () => {
  beforeEach(() => {
    fakeStorage.clear();
  });

  test('returns null when nothing is saved', () => {
    expect(getSavedLocation()).toBeNull();
  });

  test('saves and retrieves a city', () => {
    saveLocation(validCity);
    const result = getSavedLocation();

    expect(result).toEqual(validCity);
  });

  test('clears saved location', () => {
    saveLocation(validCity);
    clearSavedLocation();

    expect(getSavedLocation()).toBeNull();
  });

  test('strips the timestamp from retrieved data', () => {
    saveLocation(validCity);
    const raw = JSON.parse(fakeStorage.get('cyklon:location') ?? '{}');

    expect(raw.ts).toEqual(expect.any(Number));

    const result = getSavedLocation();
    expect(result).not.toHaveProperty('ts');
  });

  test('returns null for corrupted JSON', () => {
    fakeStorage.set('cyklon:location', 'not-json');

    expect(getSavedLocation()).toBeNull();
  });

  test('returns null for data missing required fields', () => {
    fakeStorage.set('cyklon:location', JSON.stringify({ osmId: 1, name: 'Test' }));

    expect(getSavedLocation()).toBeNull();
  });

  test('returns null for data with wrong types', () => {
    fakeStorage.set(
      'cyklon:location',
      JSON.stringify({ osmId: 1, name: 'Test', lat: 'not-a-number', lng: 21.01 }),
    );

    expect(getSavedLocation()).toBeNull();
  });

  test('returns null for empty name', () => {
    fakeStorage.set(
      'cyklon:location',
      JSON.stringify({ osmId: 1, name: '', state: '', lat: 52.23, lng: 21.01 }),
    );

    expect(getSavedLocation()).toBeNull();
  });
});

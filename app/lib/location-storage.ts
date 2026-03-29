import type { CityResult } from '../types/geo';

const STORAGE_KEY = 'cyklon:location';

export function getSavedLocation(): CityResult | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CityResult & { ts?: number };
    if (!parsed.name || typeof parsed.lat !== 'number' || typeof parsed.lng !== 'number') {
      return null;
    }
    return {
      osmId: parsed.osmId,
      name: parsed.name,
      state: parsed.state,
      lat: parsed.lat,
      lng: parsed.lng,
    };
  } catch {
    return null;
  }
}

export function saveLocation(city: CityResult): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...city, ts: Date.now() }));
  } catch {
    // Storage full or unavailable
  }
}

export function clearSavedLocation(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage unavailable
  }
}

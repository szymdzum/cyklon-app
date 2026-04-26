import { useEffect } from 'react';
import { useSearchParams } from 'react-router';

import { getSavedLocation } from '../lib/location-storage';

import type { LatLng } from '../types/geo';

const POLAND_CENTER = { lng: 19.1, lat: 51.9 };
const INITIAL_ZOOM = 6;
const FLY_ZOOM = 13;
const FLY_DURATION = 800;

export function useLocationState(flyTo: (coords: LatLng, zoom?: number) => void) {
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    if (searchParams.has('lat') && searchParams.has('lng')) return;
    const saved = getSavedLocation();
    if (!saved) return;
    setSearchParams(
      (prev) => {
        prev.set('lat', String(saved.lat));
        prev.set('lng', String(saved.lng));
        return prev;
      },
      { replace: true },
    );
    flyTo(saved);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
}

export { FLY_ZOOM, FLY_DURATION, POLAND_CENTER, INITIAL_ZOOM };

import { useEffect } from 'react';
import { useSearchParams } from 'react-router';

import { getSavedLocation } from '../lib/location-storage';

import type { LatLng } from '../types/geo';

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

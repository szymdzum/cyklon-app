import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';

import { getSavedLocation, saveLocation, clearSavedLocation } from '../lib/location-storage';

import type { CityResult, LatLng } from '../types/geo';

const POLAND_CENTER = { lng: 19.1, lat: 51.9 };
const INITIAL_ZOOM = 6;
const FLY_ZOOM = 13;
const FLY_DURATION = 800;

export function useLocationState(flyTo: (coords: LatLng, zoom?: number) => void) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [savedCity, setSavedCity] = useState<string | undefined>(() => getSavedLocation()?.name);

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

  const handleCitySelect = useCallback(
    (city: CityResult) => {
      flyTo(city);
      setSearchParams({ lat: String(city.lat), lng: String(city.lng) }, { replace: true });
      saveLocation(city);
      setSavedCity(city.name);
    },
    [flyTo, setSearchParams],
  );

  const handleCityClear = useCallback(() => {
    clearSavedLocation();
    setSavedCity(undefined);
    setSearchParams({}, { replace: true });
    flyTo(POLAND_CENTER, INITIAL_ZOOM);
  }, [flyTo, setSearchParams]);

  return { savedCity, handleCitySelect, handleCityClear };
}

export { FLY_ZOOM, FLY_DURATION, POLAND_CENTER, INITIAL_ZOOM };

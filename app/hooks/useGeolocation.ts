import maplibregl from 'maplibre-gl';
import { useCallback, useRef, useEffect } from 'react';
import { useSearchParams } from 'react-router';

import { FLY_ZOOM } from '../lib/map-config';

import type { MapRef } from 'react-map-gl/maplibre';

export function useGeolocation(mapRef: React.RefObject<MapRef | null>) {
  const [, setSearchParams] = useSearchParams();
  const geoCtrlRef = useRef<maplibregl.GeolocateControl | null>(null);
  const setSearchParamsRef = useRef(setSearchParams);

  useEffect(() => {
    setSearchParamsRef.current = setSearchParams;
  }, [setSearchParams]);

  const handleMapLoad = useCallback(() => {
    const map = mapRef.current?.getMap();
    if (!map || geoCtrlRef.current) return;

    const ctrl = new maplibregl.GeolocateControl({
      trackUserLocation: true,
      showAccuracyCircle: false,
      positionOptions: { enableHighAccuracy: true },
    });
    ctrl.on('geolocate', (e: GeolocationPosition) => {
      setSearchParamsRef.current(
        { lat: String(e.coords.latitude), lng: String(e.coords.longitude) },
        { replace: true },
      );
      map.flyTo({
        center: [e.coords.longitude, e.coords.latitude],
        zoom: Math.max(map.getZoom(), FLY_ZOOM),
      });
    });
    map.addControl(ctrl, 'bottom-right');
    geoCtrlRef.current = ctrl;
  }, [mapRef]);

  return { handleMapLoad };
}

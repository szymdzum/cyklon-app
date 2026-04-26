import { createContext, useContext } from 'react';

import type { LatLng } from '../types/geo';

export interface MapContextValue {
  flyTo: (coords: LatLng, zoom?: number) => void;
  openVenueById: (id: string) => void;
}

export const MapContext = createContext<MapContextValue | null>(null);

export function useMapContext(): MapContextValue {
  const ctx = useContext(MapContext);
  if (!ctx) {
    throw new Error('useMapContext must be used inside <MapContext.Provider>');
  }
  return ctx;
}

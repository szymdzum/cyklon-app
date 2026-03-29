import { useState, useCallback, useRef, useEffect } from 'react';
import { useRevalidator, useSearchParams } from 'react-router';

import type { EventMapItem } from '../types/event';
import type { LatLng } from '../types/geo';
import type { Venue } from '../types/venue';

export type PanelState =
  | { mode: 'closed' }
  | { mode: 'venue'; venue: Venue }
  | { mode: 'event'; event: EventMapItem }
  | { mode: 'new-event' };

export function useMapPanel() {
  const [panel, setPanel] = useState<PanelState>({ mode: 'closed' });
  const [panelKey, setPanelKey] = useState(0);
  const [eventCoords, setEventCoords] = useState<LatLng | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const revalidator = useRevalidator();
  const didOpenFromUrl = useRef(false);

  const isCreating = panel.mode === 'new-event';
  const isOpen = panel.mode !== 'closed';

  useEffect(() => {
    if (!didOpenFromUrl.current && searchParams.get('panel') === 'new-event') {
      didOpenFromUrl.current = true;
      setPanel({ mode: 'new-event' });
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const close = useCallback(() => {
    setPanel({ mode: 'closed' });
    setEventCoords(null);
    setPanelKey((k) => k + 1);
  }, []);

  const openVenue = useCallback((venue: Venue) => {
    setPanel({ mode: 'venue', venue });
  }, []);

  const openEvent = useCallback((event: EventMapItem) => {
    setPanel({ mode: 'event', event });
  }, []);

  const openNewEvent = useCallback(() => {
    setPanel({ mode: 'new-event' });
  }, []);

  const onEventCreated = useCallback(() => {
    close();
    revalidator.revalidate();
  }, [close, revalidator]);

  const setCoords = useCallback((coords: LatLng) => {
    setEventCoords(coords);
  }, []);

  return {
    panel,
    panelKey,
    eventCoords,
    isCreating,
    isOpen,
    close,
    openVenue,
    openEvent,
    openNewEvent,
    onEventCreated,
    setCoords,
  };
}

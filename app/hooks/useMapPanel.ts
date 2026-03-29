import { useState, useCallback, useRef, useEffect } from 'react';
import { useRevalidator, useSearchParams } from 'react-router';

import type { Event } from '../types/event';
import type { LatLng } from '../types/geo';
import type { Venue } from '../types/venue';

export type PanelState =
  | { mode: 'closed' }
  | { mode: 'venue'; venue: Venue }
  | { mode: 'event'; event: Event }
  | { mode: 'new-event' }
  | { mode: 'login' }
  | { mode: 'profile' };

export function useMapPanel(events: Event[]) {
  const [panel, setPanel] = useState<PanelState>({ mode: 'closed' });
  const [panelKey, setPanelKey] = useState(0);
  const [eventCoords, setEventCoords] = useState<LatLng | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const revalidator = useRevalidator();
  const didOpenFromUrl = useRef(false);

  const isCreating = panel.mode === 'new-event';
  const isOpen = panel.mode !== 'closed';

  useEffect(() => {
    if (didOpenFromUrl.current) return;

    const panelParam = searchParams.get('panel');
    const eventParam = searchParams.get('event');

    if (panelParam === 'new-event' || panelParam === 'login' || panelParam === 'profile') {
      didOpenFromUrl.current = true;
      setPanel({ mode: panelParam });
      setSearchParams(
        (prev) => {
          prev.delete('panel');
          return prev;
        },
        { replace: true },
      );
    } else if (eventParam) {
      const found = events.find((e) => e.id === eventParam);
      if (found) {
        didOpenFromUrl.current = true;
        setPanel({ mode: 'event', event: found });
        setSearchParams(
          (prev) => {
            prev.delete('event');
            return prev;
          },
          { replace: true },
        );
      }
    }
  }, [searchParams, setSearchParams, events]);

  const close = useCallback(() => {
    setPanel({ mode: 'closed' });
    setEventCoords(null);
    setPanelKey((k) => k + 1);
  }, []);

  const openVenue = useCallback((venue: Venue) => {
    setPanel({ mode: 'venue', venue });
  }, []);

  const openEvent = useCallback((event: Event) => {
    setPanel({ mode: 'event', event });
  }, []);

  const openNewEvent = useCallback(() => {
    setPanel({ mode: 'new-event' });
  }, []);

  const openLogin = useCallback(() => {
    setPanel({ mode: 'login' });
  }, []);

  const openProfile = useCallback(() => {
    setPanel({ mode: 'profile' });
  }, []);

  const onMutated = useCallback(() => {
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
    openLogin,
    openProfile,
    onMutated,
    setCoords,
  };
}

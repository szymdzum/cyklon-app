import { useState, useCallback } from 'react';
import { useRevalidator } from 'react-router';

import { useOpenPanelFromUrl } from './useOpenPanelFromUrl';

import type { Event } from '../types/event';
import type { LatLng } from '../types/geo';
import type { PanelState } from '../types/panel';
import type { Venue } from '../types/venue';

export function useMapPanel(events: Event[]) {
  const [panel, setPanel] = useState<PanelState>({ mode: 'closed' });
  const [panelKey, setPanelKey] = useState(0);
  const [eventCoords, setEventCoords] = useState<LatLng | null>(null);
  const revalidator = useRevalidator();

  useOpenPanelFromUrl(events, setPanel);

  const isCreating = panel.mode === 'new-event';
  const isOpen = panel.mode !== 'closed';

  const close = useCallback(() => {
    setPanel({ mode: 'closed' });
    setEventCoords(null);
    setPanelKey((k) => k + 1);
  }, []);

  const openVenue = useCallback((venue: Venue) => setPanel({ mode: 'venue', venue }), []);
  const openEvent = useCallback((event: Event) => setPanel({ mode: 'event', event }), []);
  const openNewEvent = useCallback(() => setPanel({ mode: 'new-event' }), []);
  const openLogin = useCallback(() => setPanel({ mode: 'login' }), []);
  const openProfile = useCallback(() => setPanel({ mode: 'profile' }), []);

  const onMutated = useCallback(() => {
    close();
    revalidator.revalidate();
  }, [close, revalidator]);

  const setCoords = useCallback((coords: LatLng) => setEventCoords(coords), []);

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

import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router';

import type { Event } from '../types/event';
import type { PanelState } from '../types/panel';

const URL_PANEL_MODES = ['new-event', 'login', 'profile'] as const;
type UrlPanelMode = (typeof URL_PANEL_MODES)[number];

function isUrlPanelMode(value: string | null): value is UrlPanelMode {
  return value !== null && (URL_PANEL_MODES as readonly string[]).includes(value);
}

export function useOpenPanelFromUrl(events: Event[], setPanel: (panel: PanelState) => void) {
  const [searchParams, setSearchParams] = useSearchParams();
  const didOpen = useRef(false);

  useEffect(() => {
    if (didOpen.current) return;

    const panelParam = searchParams.get('panel');
    if (isUrlPanelMode(panelParam)) {
      didOpen.current = true;
      setPanel({ mode: panelParam });
      setSearchParams(
        (prev) => {
          prev.delete('panel');
          return prev;
        },
        { replace: true },
      );
      return;
    }

    const eventParam = searchParams.get('event');
    if (!eventParam) return;

    const found = events.find((e) => e.id === eventParam);
    if (!found) return;

    didOpen.current = true;
    setPanel({ mode: 'event', event: found });
    setSearchParams(
      (prev) => {
        prev.delete('event');
        return prev;
      },
      { replace: true },
    );
  }, [searchParams, setSearchParams, events, setPanel]);
}

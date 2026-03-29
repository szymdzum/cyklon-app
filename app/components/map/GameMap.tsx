import { useMemo, useCallback, useRef } from 'react';
import {
  Map,
  Marker,
  NavigationControl,
  type MapRef,
  type MapLayerMouseEvent,
} from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';

import { useMapPanel } from '../../hooks/useMapPanel';
import { useTranslation } from '../../hooks/useTranslation';
import { MAP_STYLE, VENUE_COLORS, EVENT_PIN_COLOR } from '../../lib/constants';
import { MapNav } from '../MapNav';

import { EventForm } from './EventForm';
import { EventPanelContent } from './EventPanelContent';
import { LoginPromptPanel } from './LoginPromptPanel';
import { MapPin } from './MapPin';
import { SidePanel } from './SidePanel';
import { VenuePanelContent } from './VenuePanelContent';

import type { EventMapItem } from '../../types/event';
import type { LatLng } from '../../types/geo';
import type { Venue } from '../../types/venue';

const POLAND_CENTER = { longitude: 19.1, latitude: 51.9 };
const INITIAL_ZOOM = 6;
const FLY_ZOOM = 13;
const FLY_DURATION = 800;

interface GameMapProps {
  venues: Venue[];
  events: EventMapItem[];
  isLoggedIn: boolean;
  userId: string | null;
}

export function GameMap({ venues, events, isLoggedIn, userId }: Readonly<GameMapProps>) {
  const { t } = useTranslation();
  const mapRef = useRef<MapRef>(null);
  const {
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
  } = useMapPanel();

  const flyTo = useCallback((coords: LatLng) => {
    mapRef.current?.flyTo({
      center: [coords.lng, coords.lat],
      zoom: FLY_ZOOM,
      duration: FLY_DURATION,
    });
  }, []);

  const handleMapClick = useCallback(
    (e: MapLayerMouseEvent) => {
      if (isCreating) {
        setCoords({ lng: e.lngLat.lng, lat: e.lngLat.lat });
      } else {
        close();
      }
    },
    [isCreating, setCoords, close],
  );

  const handleVenueFormSelect = useCallback(
    (venue: Venue) => {
      setCoords({ lng: venue.lng, lat: venue.lat });
      flyTo(venue);
    },
    [flyTo, setCoords],
  );

  const venueMarkers = useMemo(
    () =>
      venues.map((venue) => (
        <Marker
          key={venue.id}
          longitude={venue.lng}
          latitude={venue.lat}
          anchor="bottom"
          onClick={(e) => {
            e.originalEvent.stopPropagation();
            if (isCreating) {
              setCoords({ lng: venue.lng, lat: venue.lat });
            } else {
              openVenue(venue);
              flyTo(venue);
            }
          }}
        >
          <MapPin color={VENUE_COLORS[venue.type]} />
        </Marker>
      )),
    [venues, flyTo, isCreating, openVenue, setCoords],
  );

  const eventMarkers = useMemo(
    () =>
      events.map((event) => (
        <Marker
          key={event.id}
          longitude={event.lng}
          latitude={event.lat}
          anchor="bottom"
          onClick={(e) => {
            e.originalEvent.stopPropagation();
            openEvent(event);
            flyTo(event);
          }}
        >
          <MapPin color={EVENT_PIN_COLOR} />
        </Marker>
      )),
    [events, flyTo, openEvent],
  );

  const panelTitle = (() => {
    switch (panel.mode) {
      case 'venue':
        return panel.venue.name;
      case 'event':
        return panel.event.title;
      case 'new-event':
        return t('event.newTitle');
      default:
        return '';
    }
  })();

  return (
    <div className="relative w-full h-screen">
      <MapNav isLoggedIn={isLoggedIn} onNewEvent={openNewEvent} />

      <SidePanel key={panelKey} isOpen={isOpen} onClose={close} title={panelTitle}>
        {panel.mode === 'venue' && <VenuePanelContent venue={panel.venue} />}
        {panel.mode === 'event' && (
          <EventPanelContent
            event={panel.event}
            isHost={userId === panel.event.host_id}
            onDeleted={onEventCreated}
          />
        )}
        {panel.mode === 'new-event' &&
          (isLoggedIn ? (
            <EventForm
              venues={venues}
              coordinates={eventCoords}
              onVenueSelect={handleVenueFormSelect}
              onCreated={onEventCreated}
            />
          ) : (
            <LoginPromptPanel />
          ))}
      </SidePanel>

      <Map
        ref={mapRef}
        initialViewState={{
          ...POLAND_CENTER,
          zoom: INITIAL_ZOOM,
        }}
        style={{ width: '100%', height: '100%', position: 'relative', zIndex: 0 }}
        mapStyle={MAP_STYLE}
        cursor={isCreating ? 'crosshair' : undefined}
        onClick={handleMapClick}
      >
        <NavigationControl position="top-right" />
        {venueMarkers}
        {eventMarkers}
        {isCreating && eventCoords && (
          <Marker longitude={eventCoords.lng} latitude={eventCoords.lat} anchor="bottom">
            <MapPin color={EVENT_PIN_COLOR} />
          </Marker>
        )}
      </Map>
    </div>
  );
}

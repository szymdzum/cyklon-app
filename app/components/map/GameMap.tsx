import { useMemo, useCallback, useRef } from 'react';
import {
  Map,
  Marker,
  NavigationControl,
  type MapRef,
  type MapLayerMouseEvent,
} from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';

import { MapContext } from '../../contexts/MapContext';
import { useGeolocation } from '../../hooks/useGeolocation';
import { useLocationState } from '../../hooks/useLocationState';
import { useMapPanel } from '../../hooks/useMapPanel';
import { useTranslation } from '../../hooks/useTranslation';
import { MAP_STYLE } from '../../lib/constants';
import { POLAND_CENTER, INITIAL_ZOOM, FLY_ZOOM, FLY_DURATION } from '../../lib/map-config';
import { MapNav } from '../nav/MapNav';

import { EventPin, VenuePin } from './MapPin';
import { PanelBody } from './PanelBody';
import { SidePanel } from './SidePanel';

import type { Event } from '../../types/event';
import type { LatLng } from '../../types/geo';
import type { Venue } from '../../types/venue';

interface GameMapProps {
  venues: Venue[];
  events: Event[];
  isLoggedIn: boolean;
  userId: string | null;
}

export function GameMap({ venues, events, isLoggedIn, userId }: Readonly<GameMapProps>) {
  const { t } = useTranslation();
  const mapRef = useRef<MapRef>(null);

  const flyTo = useCallback((coords: LatLng, zoom?: number) => {
    mapRef.current?.flyTo({
      center: [coords.lng, coords.lat],
      zoom: zoom ?? FLY_ZOOM,
      duration: FLY_DURATION,
    });
  }, []);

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
    openLogin,
    openProfile,
    onMutated,
    setCoords,
  } = useMapPanel(events);

  useLocationState(flyTo);
  const { handleMapLoad } = useGeolocation(mapRef);

  const openVenueById = useCallback(
    (id: string) => {
      const venue = venues.find((v) => v.id === id);
      if (!venue) return;
      openVenue(venue);
      flyTo(venue);
    },
    [venues, openVenue, flyTo],
  );

  const mapContextValue = useMemo(() => ({ flyTo, openVenueById }), [flyTo, openVenueById]);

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

  const selectedVenueId = panel.mode === 'venue' ? panel.venue.id : null;
  const selectedEventId = panel.mode === 'event' ? panel.event.id : null;

  const venueMarkers = useMemo(
    () =>
      venues.map((venue) => (
        <Marker
          key={venue.id}
          longitude={venue.lng}
          latitude={venue.lat}
          anchor="center"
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
          <VenuePin type={venue.type} selected={venue.id === selectedVenueId} />
        </Marker>
      )),
    [venues, flyTo, isCreating, openVenue, setCoords, selectedVenueId],
  );

  const eventMarkers = useMemo(
    () =>
      events.map((event) => (
        <Marker
          key={event.id}
          longitude={event.lng}
          latitude={event.lat}
          anchor="center"
          offset={[0, -24]}
          onClick={(e) => {
            e.originalEvent.stopPropagation();
            openEvent(event);
            flyTo(event);
          }}
        >
          <EventPin
            confirmed={event.confirmed_count}
            max={event.max_players}
            selected={event.id === selectedEventId}
          />
        </Marker>
      )),
    [events, flyTo, openEvent, selectedEventId],
  );

  const panelTitle = (() => {
    switch (panel.mode) {
      case 'venue':
        return panel.venue.name;
      case 'event':
        return panel.event.title;
      case 'new-event':
        return t('event.newTitle');
      case 'login':
        return t('auth.loginTitle');
      case 'profile':
        return t('profile.title');
      default:
        return '';
    }
  })();

  return (
    <MapContext.Provider value={mapContextValue}>
      <div className="relative w-full h-screen">
        <MapNav
          isLoggedIn={isLoggedIn}
          onNewEvent={openNewEvent}
          onLogin={openLogin}
          onProfile={openProfile}
        />

        <SidePanel key={panelKey} isOpen={isOpen} onClose={close} title={panelTitle}>
          <PanelBody
            panel={panel}
            userId={userId}
            isLoggedIn={isLoggedIn}
            venues={venues}
            eventCoords={eventCoords}
            onVenueFormSelect={handleVenueFormSelect}
            onMutated={onMutated}
          />
        </SidePanel>

        <Map
          ref={mapRef}
          initialViewState={{
            longitude: POLAND_CENTER.lng,
            latitude: POLAND_CENTER.lat,
            zoom: INITIAL_ZOOM,
          }}
          style={{ width: '100%', height: '100%', position: 'relative', zIndex: 0 }}
          mapStyle={MAP_STYLE}
          cursor={isCreating ? 'crosshair' : undefined}
          onLoad={handleMapLoad}
          onClick={handleMapClick}
        >
          <NavigationControl position="bottom-right" />
          {venueMarkers}
          {eventMarkers}
          {isCreating && eventCoords && (
            <Marker
              longitude={eventCoords.lng}
              latitude={eventCoords.lat}
              anchor="center"
              offset={[0, -24]}
            >
              <EventPin confirmed={0} max={4} selected />
            </Marker>
          )}
        </Map>
      </div>
    </MapContext.Provider>
  );
}

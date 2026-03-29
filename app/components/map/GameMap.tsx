import { useMemo, useCallback, useRef } from 'react';
import {
  Map,
  Marker,
  NavigationControl,
  type MapRef,
  type MapLayerMouseEvent,
} from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';

import { useGeolocation } from '../../hooks/useGeolocation';
import {
  useLocationState,
  FLY_ZOOM,
  FLY_DURATION,
  POLAND_CENTER,
  INITIAL_ZOOM,
} from '../../hooks/useLocationState';
import { useMapPanel } from '../../hooks/useMapPanel';
import { useTranslation } from '../../hooks/useTranslation';
import { MAP_STYLE, VENUE_COLORS, EVENT_PIN_COLOR } from '../../lib/constants';
import { MapNav } from '../MapNav';

import { EventForm } from './EventForm';
import { EventPanelContent } from './EventPanelContent';
import { LoginPanelContent } from './LoginPanelContent';
import { MapPin } from './MapPin';
import { ProfilePanelContent } from './ProfilePanelContent';
import { SidePanel } from './SidePanel';
import { VenuePanelContent } from './VenuePanelContent';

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

  const { savedCity, handleCitySelect, handleCityClear } = useLocationState(flyTo);
  const { handleMapLoad } = useGeolocation(mapRef);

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
      case 'login':
        return t('auth.loginTitle');
      case 'profile':
        return t('profile.title');
      default:
        return '';
    }
  })();

  return (
    <div className="relative w-full h-screen">
      <MapNav
        isLoggedIn={isLoggedIn}
        savedCity={savedCity}
        onNewEvent={openNewEvent}
        onLogin={openLogin}
        onProfile={openProfile}
        onCitySelect={handleCitySelect}
        onCityClear={handleCityClear}
      />

      <SidePanel key={panelKey} isOpen={isOpen} onClose={close} title={panelTitle}>
        {panel.mode === 'venue' && <VenuePanelContent venue={panel.venue} />}
        {panel.mode === 'event' && (
          <EventPanelContent
            event={panel.event}
            isHost={userId === panel.event.host_id}
            isLoggedIn={isLoggedIn}
            onMutated={onMutated}
          />
        )}
        {panel.mode === 'new-event' &&
          (isLoggedIn ? (
            <EventForm
              venues={venues}
              coordinates={eventCoords}
              onVenueSelect={handleVenueFormSelect}
              onCreated={onMutated}
            />
          ) : (
            <LoginPanelContent redirectTo="/?panel=new-event" />
          ))}
        {panel.mode === 'login' && <LoginPanelContent />}
        {panel.mode === 'profile' && <ProfilePanelContent />}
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
          <Marker longitude={eventCoords.lng} latitude={eventCoords.lat} anchor="bottom">
            <MapPin color={EVENT_PIN_COLOR} />
          </Marker>
        )}
      </Map>
    </div>
  );
}

import { useState, useMemo, useCallback, useRef } from "react";
import {
  Map,
  Marker,
  NavigationControl,
  type MapRef,
} from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Venue } from "../../types/venue";
import { MAP_STYLE, VENUE_COLORS } from "../../lib/constants";
import { MapPin } from "./MapPin";
import { VenuePanel } from "./VenuePanel";

const POLAND_CENTER = { longitude: 19.1, latitude: 51.9 };
const INITIAL_ZOOM = 6;

export function GameMap({ venues }: { venues: Venue[] }) {
  const [selected, setSelected] = useState<Venue | null>(null);
  const mapRef = useRef<MapRef>(null);

  const handleSelect = useCallback((venue: Venue) => {
    setSelected(venue);
    mapRef.current?.flyTo({
      center: [venue.lng, venue.lat],
      zoom: 13,
      duration: 800,
    });
  }, []);

  const markers = useMemo(
    () =>
      venues.map((venue) => (
        <Marker
          key={venue.id}
          longitude={venue.lng}
          latitude={venue.lat}
          anchor="bottom"
          onClick={(e) => {
            e.originalEvent.stopPropagation();
            handleSelect(venue);
          }}
        >
          <MapPin color={VENUE_COLORS[venue.type]} />
        </Marker>
      )),
    [venues, handleSelect]
  );

  return (
    <div className="relative w-full h-screen">
      {selected && (
        <VenuePanel venue={selected} onClose={() => setSelected(null)} />
      )}
      <Map
        ref={mapRef}
        initialViewState={{
          ...POLAND_CENTER,
          zoom: INITIAL_ZOOM,
        }}
        style={{ width: "100%", height: "100%" }}
        mapStyle={MAP_STYLE}
        onClick={() => setSelected(null)}
      >
        <NavigationControl position="top-right" />
        {markers}
      </Map>
    </div>
  );
}

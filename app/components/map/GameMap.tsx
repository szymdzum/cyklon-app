import { useState, useMemo, useCallback, useRef } from "react";
import {
  Map,
  Marker,
  NavigationControl,
  type MapRef,
} from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";
import { Link } from "react-router";
import { FormattedMessage } from "react-intl";
import type { Venue } from "../../types/venue";
import { MAP_STYLE, VENUE_COLORS } from "../../lib/constants";
import { MapPin } from "./MapPin";
import { VenuePanel } from "./VenuePanel";
import { Button } from "../ui/button";

const POLAND_CENTER = { longitude: 19.1, latitude: 51.9 };
const INITIAL_ZOOM = 6;

export function GameMap({
  venues,
  isLoggedIn,
}: {
  venues: Venue[];
  isLoggedIn: boolean;
}) {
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
      <nav className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between px-4 py-2 pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto">
          <Link
            to="/"
            className="text-lg font-bold bg-white/90 backdrop-blur px-3 py-1.5 rounded-lg shadow-sm"
          >
            Cyklon
          </Link>
          <Link to="/about">
            <Button variant="secondary" size="sm" className="bg-white/90 backdrop-blur shadow-sm">
              <FormattedMessage id="about.title" />
            </Button>
          </Link>
        </div>

        <div className="flex items-center gap-2 pointer-events-auto">
          <Link to="/event/new">
            <Button size="sm" className="shadow-sm">
              + <FormattedMessage id="nav.newEvent" />
            </Button>
          </Link>
          {isLoggedIn ? (
            <Link to="/profile">
              <Button variant="secondary" size="sm" className="bg-white/90 backdrop-blur shadow-sm">
                <FormattedMessage id="nav.profile" />
              </Button>
            </Link>
          ) : (
            <Link to="/login">
              <Button variant="outline" size="sm" className="bg-white/90 backdrop-blur shadow-sm">
                <FormattedMessage id="nav.login" />
              </Button>
            </Link>
          )}
        </div>
      </nav>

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

import { useState, useMemo, useCallback } from "react";
import { Map, Marker, Popup, NavigationControl } from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";

const POLAND_CENTER = { longitude: 19.1, latitude: 51.9 };
const INITIAL_ZOOM = 6;
const MAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";

const VENUE_COLORS: Record<string, string> = {
  cafe: "#d97706",
  store: "#2563eb",
  pub: "#7c3aed",
  library: "#059669",
  club: "#dc2626",
  other: "#6b7280",
};

type Venue = {
  id: string;
  name: string;
  type: string;
  city: string;
  address: string;
  lng: number;
  lat: number;
  description: string | null;
  website: string | null;
};

export function GameMap({ venues }: { venues: Venue[] }) {
  const [selected, setSelected] = useState<Venue | null>(null);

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
            setSelected(venue);
          }}
        >
          <svg width="24" height="32" viewBox="0 0 24 32">
            <path
              d="M12 0C5.4 0 0 5.4 0 12c0 9 12 20 12 20s12-11 12-20C24 5.4 18.6 0 12 0z"
              fill={VENUE_COLORS[venue.type] ?? VENUE_COLORS.other}
            />
            <circle cx="12" cy="11" r="5" fill="white" />
          </svg>
        </Marker>
      )),
    [venues]
  );

  const onMapClick = useCallback(() => setSelected(null), []);

  return (
    <Map
      initialViewState={{
        ...POLAND_CENTER,
        zoom: INITIAL_ZOOM,
      }}
      style={{ width: "100%", height: "100vh" }}
      mapStyle={MAP_STYLE}
      onClick={onMapClick}
    >
      <NavigationControl position="top-right" />
      {markers}
      {selected && (
        <Popup
          longitude={selected.lng}
          latitude={selected.lat}
          anchor="bottom"
          offset={[0, -32]}
          onClose={() => setSelected(null)}
          closeOnClick={false}
        >
          <div style={{ minWidth: 160, fontFamily: "Inter, sans-serif" }}>
            <strong>{selected.name}</strong>
            <div style={{ fontSize: 12, color: "#666", marginTop: 2 }}>
              {selected.type} &middot; {selected.city}
            </div>
            <div style={{ fontSize: 12, marginTop: 4 }}>
              {selected.address}
            </div>
            {selected.description && (
              <div style={{ fontSize: 12, marginTop: 4, color: "#444" }}>
                {selected.description}
              </div>
            )}
            {selected.website && (
              <a
                href={selected.website}
                target="_blank"
                rel="noopener noreferrer"
                style={{ fontSize: 12, marginTop: 4, display: "block" }}
              >
                Strona www
              </a>
            )}
          </div>
        </Popup>
      )}
    </Map>
  );
}

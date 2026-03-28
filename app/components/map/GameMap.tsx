import { Map, NavigationControl } from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";

const POLAND_CENTER = { longitude: 19.1, latitude: 51.9 };
const INITIAL_ZOOM = 6;
const MAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";

export function GameMap() {
  return (
    <Map
      initialViewState={{
        ...POLAND_CENTER,
        zoom: INITIAL_ZOOM,
      }}
      style={{ width: "100%", height: "100vh" }}
      mapStyle={MAP_STYLE}
    >
      <NavigationControl position="top-right" />
    </Map>
  );
}

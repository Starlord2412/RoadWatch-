import { useEffect } from "react";
import { MapContainer, TileLayer, CircleMarker, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export const NAGPUR_CENTER = [21.1458, 79.0882];
export const LIGHT_TILES = "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png";
export const TILE_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';

function ClickToPick({ onPick }) {
  useMapEvents({ click: (e) => onPick(e.latlng.lat, e.latlng.lng) });
  return null;
}

function FlyToPin({ coords }) {
  const map = useMap();
  useEffect(() => {
    if (coords) map.flyTo([coords.lat, coords.lng], Math.max(map.getZoom(), 16), { duration: 0.6 });
  }, [coords, map]);
  return null;
}

// Small map where the person taps to drop a pin (or uses GPS from the parent)
export default function LocationPicker({ coords, onPick }) {
  return (
    <MapContainer center={coords ? [coords.lat, coords.lng] : NAGPUR_CENTER} zoom={coords ? 16 : 12} className="mini-map" scrollWheelZoom={false}>
      <TileLayer attribution={TILE_ATTRIBUTION} url={LIGHT_TILES} />
      <ClickToPick onPick={onPick} />
      <FlyToPin coords={coords} />
      {coords && (
        <>
          <CircleMarker center={[coords.lat, coords.lng]} radius={16} pathOptions={{ color: "#1D4ED8", weight: 0, fillColor: "#1D4ED8", fillOpacity: 0.2 }} />
          <CircleMarker center={[coords.lat, coords.lng]} radius={8} pathOptions={{ color: "#fff", weight: 2.5, fillColor: "#1D4ED8", fillOpacity: 1 }} />
        </>
      )}
    </MapContainer>
  );
}

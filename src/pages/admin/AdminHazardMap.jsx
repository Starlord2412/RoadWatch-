import { useMemo, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Circle, Rectangle, Tooltip, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { LocateFixed } from "lucide-react";
import HazardDetailModal from "../../components/HazardDetailModal.jsx";
import SeverityBadge from "../../components/SeverityBadge.jsx";
import { LIGHT_TILES, TILE_ATTRIBUTION, NAGPUR_CENTER } from "../../components/LocationPicker.jsx";
import { SEVERITY_COLORS } from "../user/HazardMap.jsx";
import useReports from "../../hooks/useReports.js";
import { withCoords } from "../../utils/geo.js";

// Approximate zone boxes, only for the demo (not official ward boundaries)
const ZONES = [
  { name: "Zone 1: Dharampeth", bounds: [[21.125, 79.04], [21.15, 79.072]] },
  { name: "Zone 4: Dhantoli / Sitabuldi", bounds: [[21.115, 79.072], [21.155, 79.1]] },
  { name: "Zone 6: Gandhibagh", bounds: [[21.13, 79.1], [21.16, 79.125]] },
];

function Recenter({ trigger }) {
  const map = useMap();
  // Re-run whenever the button is pressed
  useMemo(() => {
    if (trigger) map.flyTo(NAGPUR_CENTER, 12, { duration: 0.6 });
  }, [trigger, map]);
  return null;
}

export default function AdminHazardMap() {
  const reports = useReports();
  const [layers, setLayers] = useState({ pins: true, hotspots: false, zones: false, resolved: false });
  const [selectedId, setSelectedId] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [recenter, setRecenter] = useState(0);

  const located = useMemo(() => withCoords(reports), [reports]);
  const unresolved = located.filter((r) => r.status !== "Resolved");
  const resolved = located.filter((r) => r.status === "Resolved");
  const visible = layers.resolved ? located : unresolved;

  const count = (severity) => unresolved.filter((r) => r.severity === severity).length;
  const selected = located.find((r) => r.id === selectedId) || [...unresolved].sort((a, b) => b.score - a.score)[0] || null;

  const toggle = (key) => setLayers((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <>
      <section className="layer-bar">
        <div className="layer-group">
          <span>Map Layers:</span>
          <button type="button" className={layers.pins ? "layer-toggle on" : "layer-toggle"} onClick={() => toggle("pins")}>Hazard Pins ({unresolved.length})</button>
          <button type="button" className={layers.hotspots ? "layer-toggle on" : "layer-toggle"} onClick={() => toggle("hotspots")}>Traffic Hotspots</button>
          <button type="button" className={layers.zones ? "layer-toggle on" : "layer-toggle"} onClick={() => toggle("zones")}>Zone Boundaries (demo)</button>
          <button type="button" className={layers.resolved ? "layer-toggle on" : "layer-toggle"} onClick={() => toggle("resolved")}>Resolved History ({resolved.length})</button>
        </div>
        <div className="legend-inline">
          <span><i className="dot dot-critical"></i>Critical ({count("Critical")})</span>
          <span><i className="dot dot-high"></i>High ({count("High")})</span>
          <span><i className="dot dot-medium"></i>Medium ({count("Medium")})</span>
          <span><i className="dot dot-low"></i>Low ({count("Low")})</span>
        </div>
      </section>

      <section className="map-workspace">
        <MapContainer center={NAGPUR_CENTER} zoom={12} className="leaflet-map" scrollWheelZoom>
          <TileLayer attribution={TILE_ATTRIBUTION} url={LIGHT_TILES} />
          <Recenter trigger={recenter} />

          {layers.zones && ZONES.map((z) => (
            <Rectangle key={z.name} bounds={z.bounds} pathOptions={{ color: "#64748B", weight: 1.5, dashArray: "6 4", fillOpacity: 0.03 }}>
              <Tooltip permanent direction="center">{z.name}</Tooltip>
            </Rectangle>
          ))}

          {layers.hotspots && unresolved.filter((r) => r.traffic === "High").map((r) => (
            <Circle key={"h" + r.id} center={[r.lat, r.lng]} radius={450} pathOptions={{ color: "#A56A07", weight: 0, fillColor: "#F59E0B", fillOpacity: 0.18 }} />
          ))}

          {layers.pins && visible.map((r) => {
            const done = r.status === "Resolved";
            return (
              <CircleMarker
                key={r.id}
                center={[r.lat, r.lng]}
                radius={r.id === selected?.id ? 12 : 9}
                pathOptions={{ color: "#fff", weight: 2.5, fillColor: done ? "#94A3B8" : SEVERITY_COLORS[r.severity] || "#475569", fillOpacity: done ? 0.7 : 1 }}
                eventHandlers={{ click: () => setSelectedId(r.id) }}
              />
            );
          })}
        </MapContainer>

        <div className="map-legend" style={{ left: "auto", right: 10, bottom: "auto", top: 10, padding: 0, border: "none", background: "none", boxShadow: "none" }}>
          <button type="button" className="icon-btn" aria-label="Center on Nagpur" onClick={() => setRecenter((n) => n + 1)} style={{ color: "var(--primary)", boxShadow: "var(--shadow)", marginRight: 40 }}>
            <LocateFixed size={18} />
          </button>
        </div>

        {selected && (
          <div className="inspector">
            <div className="row-between">
              <span className="mono" style={{ color: "var(--primary)" }}>{selected.id}</span>
              <span className={`pill sev-${selected.score >= 80 ? "high" : selected.score >= 50 ? "medium" : "low"}`}>Urgency {selected.score}</span>
            </div>
            <h3>{selected.type} — {selected.location}</h3>
            <p>{selected.traffic} Traffic • {selected.confirmations} citizen confirmations</p>
            <div className="toolbar"><SeverityBadge level={selected.severity} /><span className="pill pill-muted">{selected.status}</span></div>
            <button type="button" className="btn btn-primary btn-sm btn-block" onClick={() => setOpenId(selected.id)}>Open Incident Details</button>
          </div>
        )}
      </section>

      <p className="demo-note">Sample data with approximate coordinates. Zone boxes are illustrative only.</p>
      <HazardDetailModal report={reports.find((r) => r.id === openId) || null} onClose={() => setOpenId(null)} canEdit />
    </>
  );
}

import { useState, useMemo, useEffect, useRef } from "react";
import { MapContainer, TileLayer, CircleMarker, Circle, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { TriangleAlert, ShieldCheck, LocateFixed, Volume2, VolumeX, Eye, CircleCheck, BadgeCheck, MapPinOff } from "lucide-react";
import ReportThumb from "../../components/ReportThumb.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import HazardDetailModal from "../../components/HazardDetailModal.jsx";
import { LIGHT_TILES, TILE_ATTRIBUTION } from "../../components/LocationPicker.jsx";
import useReports from "../../hooks/useReports.js";
import useUserLocation from "../../hooks/useUserLocation.js";
import { confirmHazard } from "../../services/api.js";
import { sortByDistance, formatDistance } from "../../utils/geo.js";
import { toneForScore } from "../../utils/reportHelpers.js";

const RADII = [
  { label: "500m", metres: 500 },
  { label: "1 km", metres: 1000 },
  { label: "2 km", metres: 2000 },
];

// One color per severity: used for markers, dots and the legend
export const SEVERITY_COLORS = { Critical: "#991B1B", High: "#DC2626", Medium: "#A56A07", Low: "#12883E" };
const dotClass = (severity) => "dot dot-" + String(severity).toLowerCase();

// Moves the map when "target" changes
function FlyTo({ target, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (target) map.flyTo([target.lat, target.lng], zoom ?? map.getZoom(), { duration: 0.7 });
  }, [target, zoom, map]);
  return null;
}

// Keeps the map from showing grey tiles when the layout changes size
function FixSize() {
  const map = useMap();
  useEffect(() => {
    const t = setTimeout(() => map.invalidateSize(), 200);
    return () => clearTimeout(t);
  }, [map]);
  return null;
}

export default function HazardMap() {
  const reports = useReports();
  const { location, message, locate } = useUserLocation();
  const [radius, setRadius] = useState(RADII[0]);
  const [selectedId, setSelectedId] = useState(null);
  const [inspectId, setInspectId] = useState(null);
  const [voice, setVoice] = useState(false);
  const spokenFor = useRef(null);

  // Open hazards that have a location, nearest first
  const open = useMemo(() => sortByDistance(reports.filter((r) => r.status !== "Resolved"), location), [reports, location]);
  const inRadius = open.filter((r) => r.distance <= radius.metres);

  // The closest serious hazard inside the radius triggers the alert banner
  const alertHazard = inRadius.find((r) => r.severity === "High" || r.severity === "Critical" || r.score >= 80);
  const selected = open.find((r) => r.id === selectedId) || inRadius[0] || null;

  // Spoken warning (only when the person has switched voice on)
  useEffect(() => {
    if (!voice || !alertHazard || spokenFor.current === alertHazard.id) return;
    spokenFor.current = alertHazard.id;
    try {
      const text = `Caution. ${alertHazard.type} ${formatDistance(alertHazard.distance)} ahead on ${alertHazard.location}.`;
      window.speechSynthesis?.cancel();
      window.speechSynthesis?.speak(new SpeechSynthesisUtterance(text));
    } catch {
      // Speech not supported: the banner still shows
    }
  }, [voice, alertHazard]);

  function toggleVoice() {
    if (voice) window.speechSynthesis?.cancel();
    spokenFor.current = null;
    setVoice(!voice);
  }

  const flyTarget = selected && selectedId ? selected : { lat: location.lat, lng: location.lng };
  const inspected = reports.find((r) => r.id === inspectId) || null;

  return (
    <>
      <div className="row-between">
        <div>
          <h1 style={{ fontSize: 22, lineHeight: "28px", fontWeight: 600 }}>Smart Nearby Alerts</h1>
          <p className="muted">Open hazards around you on the Nagpur map.</p>
        </div>
        <button type="button" className={voice ? "voice-btn on" : "voice-btn"} aria-pressed={voice} onClick={toggleVoice}>
          {voice ? <Volume2 size={14} /> : <VolumeX size={14} />} {voice ? "Voice On" : "Voice Off"}
        </button>
      </div>

      {alertHazard ? (
        <section className="alert-banner" aria-label="Active hazard alert">
          <div className="alert-banner-main">
            <span className="alert-banner-icon"><TriangleAlert size={18} /></span>
            <div>
              <strong>{formatDistance(alertHazard.distance)} Ahead — {alertHazard.type}</strong>
              <p>{alertHazard.location} • Slow down and drive with caution.</p>
            </div>
          </div>
          <span className={`pill sev-${toneForScore(alertHazard.score)}`} style={{ background: "var(--error)", color: "#fff" }}>{alertHazard.score}</span>
        </section>
      ) : (
        <section className="alert-banner clear" aria-label="No active alert">
          <div className="alert-banner-main">
            <span className="alert-banner-icon"><ShieldCheck size={18} /></span>
            <div>
              <strong>All clear nearby</strong>
              <p>No high-urgency hazards within {radius.label}.</p>
            </div>
          </div>
        </section>
      )}

      <section className="radius-bar">
        <span className="loc mono"><LocateFixed size={16} /> {location.label} • {location.lat.toFixed(4)}° N</span>
        <div className="segmented" role="group" aria-label="Alert radius">
          {RADII.map((r) => (
            <button key={r.label} type="button" className={r.label === radius.label ? "active" : ""} onClick={() => setRadius(r)}>{r.label}</button>
          ))}
        </div>
      </section>
      {(message || !location.live) && <p className="demo-note">{message || "Showing a demo location. Tap the locate button on the map to use your GPS."}</p>}

      <section className="map-panel">
        <div className="map-panel-head">
          <span>Live Proximity Map</span>
          <span className="mono">{inRadius.length} {inRadius.length === 1 ? "alert" : "alerts"} within {radius.label}</span>
        </div>
        <div className="map-stage">
          <MapContainer center={[location.lat, location.lng]} zoom={15} scrollWheelZoom={false} className="leaflet-map">
            <TileLayer attribution={TILE_ATTRIBUTION} url={LIGHT_TILES} />
            <FixSize />
            <FlyTo target={flyTarget} zoom={selectedId ? 16 : undefined} />
            <Circle center={[location.lat, location.lng]} radius={radius.metres} pathOptions={{ color: "#1D4ED8", weight: 1.5, dashArray: "5 4", fillColor: "#1D4ED8", fillOpacity: 0.08 }} />
            <CircleMarker center={[location.lat, location.lng]} radius={14} pathOptions={{ weight: 0, fillColor: "#1D4ED8", fillOpacity: 0.2 }} />
            <CircleMarker center={[location.lat, location.lng]} radius={7} pathOptions={{ color: "#fff", weight: 2.5, fillColor: "#1D4ED8", fillOpacity: 1 }} />
            {open.map((r) => (
              <CircleMarker
                key={r.id}
                center={[r.lat, r.lng]}
                radius={r.id === selected?.id ? 12 : 9}
                pathOptions={{ color: "#fff", weight: 2.5, fillColor: SEVERITY_COLORS[r.severity] || "#475569", fillOpacity: r.distance <= radius.metres ? 1 : 0.45 }}
                eventHandlers={{ click: () => setSelectedId(r.id) }}
              />
            ))}
          </MapContainer>
          <div className="map-legend">
            <span><i className="dot-you"></i>You</span>
            <span><i className="dot-high"></i>High</span>
            <span><i className="dot-medium"></i>Med</span>
            <span><i className="dot-low"></i>Low</span>
          </div>
          <button type="button" className="icon-btn map-locate" onClick={locate} aria-label="Recenter on GPS location">
            <LocateFixed size={18} />
          </button>
        </div>
      </section>

      <div className="nearby-grid">
        {selected ? (
          <article className="selected-card">
            <div className="selected-top">
              <ReportThumb report={selected} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="row-between">
                  <span className="mono id-chip">{selected.id}</span>
                  <span className={`pill sev-${toneForScore(selected.score)}`}>Urgency {selected.score}</span>
                </div>
                <h2>{selected.type} — {selected.location}</h2>
                <p className="mono">{formatDistance(selected.distance)} away • {selected.traffic} traffic • {selected.confirmations} confirms</p>
              </div>
            </div>
            <div className="selected-actions">
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setInspectId(selected.id)}><Eye size={16} /> Inspect Hazard</button>
              {selected.iConfirmed ? (
                <button type="button" className="btn btn-teal btn-sm" disabled><BadgeCheck size={16} /> Confirmed Active</button>
              ) : (
                <button type="button" className="btn btn-outline btn-sm" onClick={() => confirmHazard(selected.id)}><CircleCheck size={16} /> Still Active</button>
              )}
            </div>
          </article>
        ) : (
          <div className="card"><EmptyState icon={MapPinOff} title="Nothing in range" text={`No open hazards within ${radius.label}. Try a larger radius.`} /></div>
        )}

        <section className="card stack-sm">
          <div className="row-between">
            <h2 style={{ fontSize: 16, lineHeight: "22px" }}>Nearby Hazards</h2>
            <span className="muted" style={{ fontSize: 11, fontWeight: 700 }}>Tap to focus</span>
          </div>
          {inRadius.length === 0 ? (
            <p className="muted">No hazards in this radius.</p>
          ) : (
            inRadius.slice(0, 6).map((r) => (
              <button key={r.id} type="button" className={r.id === selected?.id ? "hazard-row active" : "hazard-row"} onClick={() => setSelectedId(r.id)}>
                <span className="hazard-row-main">
                  <i className={dotClass(r.severity)}></i>
                  <span style={{ minWidth: 0 }}>
                    <strong>{r.location}</strong>
                    <small>{r.type} • Urgency {r.score}</small>
                  </span>
                </span>
                <span className="mono muted">{formatDistance(r.distance)}</span>
              </button>
            ))
          )}
        </section>
      </div>

      <HazardDetailModal report={inspected} onClose={() => setInspectId(null)} />
      <p className="demo-note">Sample data with approximate coordinates, for demonstration.</p>
    </>
  );
}

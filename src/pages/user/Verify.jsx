import { useMemo } from "react";
import { Navigation, Users, ThumbsUp, CircleCheck, LocateFixed, MapPinOff } from "lucide-react";
import PageHeader from "../../components/PageHeader.jsx";
import ReportThumb from "../../components/ReportThumb.jsx";
import SeverityBadge from "../../components/SeverityBadge.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import useReports from "../../hooks/useReports.js";
import useUserLocation from "../../hooks/useUserLocation.js";
import { confirmHazard, getSettings } from "../../services/api.js";
import { sortByDistance, formatDistance } from "../../utils/geo.js";

const RADIUS = 2000; // metres
const DUPLICATE_RADIUS = 50;

export default function Verify() {
  const reports = useReports();
  const { location, message, locate } = useUserLocation();

  const nearby = useMemo(
    () => sortByDistance(reports.filter((r) => r.status !== "Resolved"), location).filter((r) => r.distance <= RADIUS),
    [reports, location]
  );

  const duplicate = getSettings().duplicateRadius ? nearby.find((r) => r.distance <= DUPLICATE_RADIUS) : null;

  return (
    <>
      <PageHeader title="Verify Nearby Hazards" subtitle={`Within 2.0 km of ${location.label}`}>
        <button type="button" className="chip" onClick={locate}><LocateFixed size={14} /> Use my location</button>
      </PageHeader>
      {message && <p className="demo-note">{message}</p>}
      {!location.live && !message && <p className="demo-note">Showing a demo location. Tap “Use my location” to use your GPS.</p>}

      {duplicate && (
        <section className="alert alert-info">
          <Navigation size={18} />
          <div>
            <strong>Nearby Match ({Math.round(duplicate.distance)} m away)</strong>
            <p>{duplicate.id} at {duplicate.location} is already reported. Confirm below instead of creating a duplicate.</p>
          </div>
        </section>
      )}

      {nearby.length === 0 ? (
        <div className="card">
          <EmptyState icon={MapPinOff} title="No open hazards nearby" text="There are no unresolved reports within 2 km of this location." />
        </div>
      ) : (
        <div className="nearby-grid">
          {nearby.map((r) => (
            <article className="nearby-card" key={r.id}>
              <ReportThumb report={r} />
              <div className="nearby-body">
                <div className="row-between">
                  <SeverityBadge level={r.severity} />
                  <span className="mono muted">{formatDistance(r.distance)} away</span>
                </div>
                <h2>{r.type} — {r.location}</h2>
                <div className="confirm-line">
                  <Users size={16} />
                  <span>{r.confirmations} community confirmations</span>
                </div>
                {r.iConfirmed ? (
                  <button type="button" className="btn btn-teal btn-block" disabled>
                    <CircleCheck size={18} /> Confirmed by You
                  </button>
                ) : (
                  <button type="button" className="btn btn-primary btn-block" onClick={() => confirmHazard(r.id)}>
                    <ThumbsUp size={18} /> I Also See This Hazard
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

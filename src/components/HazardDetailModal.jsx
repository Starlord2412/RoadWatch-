import { useEffect } from "react";
import { X, MapPin, CalendarDays, Users, BadgeCheck, Gauge } from "lucide-react";
import SeverityBadge from "./SeverityBadge.jsx";
import StatusBadge from "./StatusBadge.jsx";
import ReportThumb from "./ReportThumb.jsx";
import { setReportStatus } from "../services/api.js";
import { slaHoursLeft } from "../utils/reportHelpers.js";

const STATUSES = ["Pending", "Under Review", "In Progress", "Resolved"];

// Pop-up with the full details of one report.
// canEdit = true shows the status selector (admin only).
export default function HazardDetailModal({ report, onClose, canEdit = false }) {
  useEffect(() => {
    if (!report) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [report, onClose]);

  if (!report) return null;
  const sla = slaHoursLeft(report);

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div className="modal" role="dialog" aria-modal="true" aria-label="Hazard details" onClick={(e) => e.stopPropagation()}>
        <header className="modal-head">
          <div>
            <span className="mono id-chip">{report.id}</span>
            <h2>{report.type}</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </header>

        <ReportThumb report={report} className="modal-photo" />

        <div className="modal-badges">
          <SeverityBadge level={report.severity} />
          <StatusBadge status={report.status} />
          {report.verified && <span className="pill pill-teal"><BadgeCheck size={13} /> Authority verified</span>}
        </div>

        <dl className="detail-grid">
          <div><dt><MapPin size={14} /> Location</dt><dd>{report.location}</dd></div>
          <div><dt><CalendarDays size={14} /> Reported</dt><dd>{report.date}</dd></div>
          <div><dt><Gauge size={14} /> Urgency score</dt><dd className="mono">{report.score} / 100</dd></div>
          <div><dt>Traffic level</dt><dd>{report.traffic}</dd></div>
          <div><dt>AI confidence</dt><dd className="mono">{report.confidence ? `${report.confidence}%` : "N/A"}</dd></div>
          <div><dt><Users size={14} /> Confirmations</dt><dd className="mono">{report.confirmations}</dd></div>
          {sla !== null && report.status !== "Resolved" && (
            <div><dt>Repair target</dt><dd className="mono">{sla}h remaining</dd></div>
          )}
          {Number.isFinite(Number(report.lat)) && Number(report.lat) !== 0 && (
            <div><dt>Coordinates</dt><dd className="mono">{Number(report.lat).toFixed(4)}° N, {Number(report.lng).toFixed(4)}° E</dd></div>
          )}
        </dl>

        {canEdit && (
          <label className="field">
            <span className="field-label">Update status</span>
            <select className="input" value={report.status} onChange={(e) => setReportStatus(report.id, e.target.value)}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
        )}
        <p className="demo-note">Severity and urgency score are demo (simulated) values.</p>
      </div>
    </div>
  );
}

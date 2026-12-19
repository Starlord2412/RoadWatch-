import { useState } from "react";
import { Search, MapPin, CalendarDays, ClipboardCheck, Save } from "lucide-react";
import SeverityBadge from "../../components/SeverityBadge.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import PageHeader from "../../components/PageHeader.jsx";
import useReports from "../../hooks/useReports.js";
import { setReportStatus } from "../../services/api.js";

const STATUSES = ["Pending", "Under Review", "In Progress", "Resolved"];

export default function ManageStatus() {
  const reports = useReports();
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState({}); // new status chosen but not saved yet

  const filtered = reports.filter((r) => {
    const q = search.toLowerCase();
    return [r.id, r.type, r.location].some((v) => String(v || "").toLowerCase().includes(q));
  });

  function save(id) {
    if (!selected[id]) return;
    setReportStatus(id, selected[id]);
    setSelected((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }

  return (
    <>
      <PageHeader eyebrow="Operations management" title="Manage Report Status" subtitle="Select a new status and save. Citizens see the change on Track Status. Changes are stored in this browser (demo)." />

      <div className="toolbar">
        <label className="search-field">
          <Search size={16} />
          <input type="text" placeholder="Search by report ID, hazard or location..." value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search reports" />
        </label>
        <span className="muted">{filtered.length} reports found</span>
      </div>

      {filtered.length === 0 ? (
        <div className="card"><EmptyState icon={ClipboardCheck} title="No reports found" text="Try searching with a different report ID or location." /></div>
      ) : (
        <div className="stack-sm">
          {filtered.map((r) => {
            const chosen = selected[r.id] ?? r.status;
            const changed = chosen !== r.status;
            return (
              <article className="status-card" key={r.id}>
                <div className="row-between" style={{ alignItems: "flex-start" }}>
                  <div>
                    <span className="mono id-chip">{r.id}</span>
                    <h3>{r.type || "Road Hazard"}</h3>
                  </div>
                  <SeverityBadge level={r.severity} />
                </div>
                <div className="report-meta">
                  <span><MapPin size={14} /> {r.location || "Location unavailable"}</span>
                  <span><CalendarDays size={14} /> {r.date || "Date unavailable"}</span>
                </div>
                <div className="status-controls">
                  <div className="current">
                    <span className="field-label">Current status</span>
                    <StatusBadge status={r.status} />
                  </div>
                  <label className="field">
                    <span className="field-label">Update status</span>
                    <select className="input" value={chosen} onChange={(e) => setSelected((prev) => ({ ...prev, [r.id]: e.target.value }))}>
                      {STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </label>
                  <button type="button" className="btn btn-primary" disabled={!changed} onClick={() => save(r.id)}>
                    <Save size={15} /> Save
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}

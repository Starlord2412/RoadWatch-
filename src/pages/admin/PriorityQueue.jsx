import { useMemo, useState } from "react";
import { Search, ArrowUpDown, TriangleAlert, CircleCheck } from "lucide-react";
import ReportThumb from "../../components/ReportThumb.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import HazardDetailModal from "../../components/HazardDetailModal.jsx";
import useReports from "../../hooks/useReports.js";
import { setReportStatus } from "../../services/api.js";
import { HIGH_PRIORITY_SCORE, isHighPriority, slaHoursLeft } from "../../utils/reportHelpers.js";

const DAY = 864e5;

export default function PriorityQueue() {
  const reports = useReports();
  const [search, setSearch] = useState("");
  const [scope, setScope] = useState("high"); // "high" or "all"
  const [sortOrder, setSortOrder] = useState("highest");
  const [openId, setOpenId] = useState(null);

  const critical = reports.filter(isHighPriority);
  const inField = reports.filter((r) => r.status === "In Progress").length;

  // Average days between the report date and the last update, for reports someone has acted on
  const acted = reports.filter((r) => r.status !== "Pending" && r.updated && r.date);
  const avgDays = acted.length
    ? acted.reduce((sum, r) => sum + Math.max(0, (new Date(r.updated) - new Date(r.date)) / DAY), 0) / acted.length
    : null;

  const list = useMemo(() => {
    const q = search.toLowerCase();
    return reports
      .filter((r) => r.status !== "Resolved")
      .filter((r) => scope === "all" || r.score >= HIGH_PRIORITY_SCORE)
      .filter((r) => [r.id, r.type, r.location].some((v) => String(v || "").toLowerCase().includes(q)))
      .sort((a, b) => (sortOrder === "highest" ? b.score - a.score : a.score - b.score));
  }, [reports, search, scope, sortOrder]);

  return (
    <>
      <section className="kpi-grid cols-3">
        <div className="kpi-card">
          <span>Critical Queue (Score ≥ {HIGH_PRIORITY_SCORE})</span>
          <strong className="kpi-error">{critical.length}</strong>
          <small>48-hour municipal repair target</small>
        </div>
        <div className="kpi-card">
          <span>Crews In The Field</span>
          <strong className="kpi-primary">{inField}</strong>
          <small>Reports currently In Progress</small>
        </div>
        <div className="kpi-card">
          <span>Avg. Time To First Action</span>
          <strong>{avgDays === null ? "N/A" : `${avgDays.toFixed(1)} days`}</strong>
          <small>From report date to latest update</small>
        </div>
      </section>

      <div className="toolbar">
        <label className="search-field">
          <Search size={16} />
          <input type="text" placeholder="Search report, hazard or location..." value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search" />
        </label>
        <select className="select-sm" value={scope} onChange={(e) => setScope(e.target.value)} aria-label="Which reports">
          <option value="high">Score ≥ {HIGH_PRIORITY_SCORE} (high priority)</option>
          <option value="all">All unresolved</option>
        </select>
        <label className="toolbar" style={{ gap: 4 }}>
          <ArrowUpDown size={16} className="muted" />
          <select className="select-sm" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} aria-label="Sort priority">
            <option value="highest">Highest priority first</option>
            <option value="lowest">Lowest priority first</option>
          </select>
        </label>
      </div>

      {list.length === 0 ? (
        <div className="card"><EmptyState icon={TriangleAlert} title="No unresolved reports" text="New unresolved hazard reports will appear here." /></div>
      ) : (
        <section className="dispatch-list">
          {list.map((r) => {
            const sla = slaHoursLeft(r);
            const slaClass = sla === null ? "muted" : sla <= 12 ? "sla-late" : sla <= 24 ? "sla-warn" : "muted";
            const dispatched = r.status === "In Progress";
            return (
              <article className="dispatch-card" key={r.id}>
                <ReportThumb report={r} className="dispatch-photo" />
                <div className="dispatch-body">
                  <div className="dispatch-meta">
                    <span className="mono id-chip">{r.id}</span>
                    <span className={`pill sev-${r.score >= 80 ? "high" : r.score >= 50 ? "medium" : "low"}`}>Urgency {r.score} / 100</span>
                    {sla !== null && <span className={`mono ${slaClass}`}>SLA: {sla}h remaining</span>}
                  </div>
                  <h2>{r.type} — {r.location}</h2>
                  <p>
                    {r.traffic} Traffic{r.confidence ? ` • ${r.confidence}% AI Confidence` : ""} • {r.confirmations} Citizen Confirmations • {r.status}
                  </p>
                </div>
                <div className="dispatch-actions">
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setOpenId(r.id)}>Inspect</button>
                  {dispatched ? (
                    <button type="button" className="btn btn-teal btn-sm" disabled><CircleCheck size={15} /> Crew En Route</button>
                  ) : (
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => setReportStatus(r.id, "In Progress")}>Dispatch Repair Crew</button>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}

      <HazardDetailModal report={reports.find((r) => r.id === openId) || null} onClose={() => setOpenId(null)} canEdit />
    </>
  );
}

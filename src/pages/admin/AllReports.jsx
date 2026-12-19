import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, FileText, MapPin, CalendarDays, Download } from "lucide-react";
import PageHeader from "../../components/PageHeader.jsx";
import SeverityBadge from "../../components/SeverityBadge.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import HazardDetailModal from "../../components/HazardDetailModal.jsx";
import useReports from "../../hooks/useReports.js";
import { getSettings } from "../../services/api.js";

export default function AllReports() {
  const reports = useReports();
  const [params] = useSearchParams();
  const [search, setSearch] = useState(params.get("q") || "");
  const [statusFilter, setStatusFilter] = useState("All");
  const [severityFilter, setSeverityFilter] = useState("All");
  const [openId, setOpenId] = useState(null);
  const threshold = getSettings().confidenceThreshold;

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return reports.filter((r) => {
      const matchesSearch = [r.id, r.type, r.location].some((v) => String(v || "").toLowerCase().includes(q));
      return matchesSearch && (statusFilter === "All" || r.status === statusFilter) && (severityFilter === "All" || r.severity === severityFilter);
    });
  }, [reports, search, statusFilter, severityFilter]);

  // Download what is on screen as a spreadsheet file
  function exportCsv() {
    const header = ["Report ID", "Hazard Type", "Location", "Date", "Severity", "Urgency", "Status"];
    const rows = filtered.map((r) => [r.id, r.type, r.location, r.date, r.severity, r.score, r.status]);
    const csv = [header, ...rows].map((row) => row.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    link.download = "roadwatch-reports.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  return (
    <>
      <PageHeader eyebrow="Report management" title="All Reports" subtitle="Review and monitor road hazard reports submitted by citizens.">
        <button type="button" className="btn btn-outline btn-sm" onClick={exportCsv}><Download size={16} /> Export CSV</button>
      </PageHeader>

      <section className="kpi-grid cols-3">
        <div className="kpi-card"><span>Total Reports</span><strong>{reports.length}</strong></div>
        <div className="kpi-card"><span>Showing Results</span><strong className="kpi-primary">{filtered.length}</strong></div>
        <div className="kpi-card"><span>Low AI confidence (below {threshold}%)</span><strong>{reports.filter((r) => r.confidence && r.confidence < threshold).length}</strong></div>
      </section>

      <section className="card card-flush">
        <div className="panel-toolbar">
          <label className="search-field">
            <Search size={16} />
            <input type="text" placeholder="Search by ID, hazard or location..." value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search reports" />
          </label>
          <select className="select-sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status">
            <option value="All">All Statuses</option>
            <option>Pending</option>
            <option>Under Review</option>
            <option>In Progress</option>
            <option>Resolved</option>
          </select>
          <select className="select-sm" value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)} aria-label="Filter by severity">
            <option value="All">All Severities</option>
            <option>Critical</option>
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon={FileText} title="No reports found" text="Try changing your search or filter settings." />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr><th>Report ID</th><th>Hazard Type</th><th>Location</th><th>Date</th><th>Severity</th><th>Urgency</th><th>Status</th></tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id}>
                    <td><button type="button" className="row-link" onClick={() => setOpenId(r.id)}>{r.id}</button></td>
                    <td>
                      {r.type || "Road Damage"}
                      {r.confidence && r.confidence < threshold && <span className="pill sev-medium" style={{ marginLeft: 6 }}>Low AI confidence</span>}
                    </td>
                    <td><span className="cell-icon"><MapPin size={14} /> {r.location || "Not provided"}</span></td>
                    <td><span className="cell-icon"><CalendarDays size={14} /> {r.date || "N/A"}</span></td>
                    <td><SeverityBadge level={r.severity} /></td>
                    <td className={`score score-${r.score >= 80 ? "high" : r.score >= 50 ? "medium" : "low"}`}>{r.score}</td>
                    <td><StatusBadge status={r.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <HazardDetailModal report={reports.find((r) => r.id === openId) || null} onClose={() => setOpenId(null)} canEdit />
    </>
  );
}

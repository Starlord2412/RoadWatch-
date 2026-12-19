import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, FileText, MapPin, CalendarDays, Plus, ArrowUpRight, Clock, CircleCheck } from "lucide-react";
import PageHeader from "../../components/PageHeader.jsx";
import StatCard from "../../components/StatCard.jsx";
import SeverityBadge from "../../components/SeverityBadge.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import ReportThumb from "../../components/ReportThumb.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import useReports from "../../hooks/useReports.js";

export default function MyReports() {
  const reports = useReports();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return reports.filter((r) => {
      const matchesSearch =
        (r.id || "").toLowerCase().includes(q) ||
        (r.location || "").toLowerCase().includes(q) ||
        (r.type || "").toLowerCase().includes(q);
      const matchesStatus = statusFilter === "All" || (r.status || "").toLowerCase() === statusFilter.toLowerCase();
      return matchesSearch && matchesStatus;
    });
  }, [reports, search, statusFilter]);

  const count = (status) => reports.filter((r) => (r.status || "").toLowerCase() === status).length;

  return (
    <>
      <PageHeader title="My Reports" subtitle="View and track the road damage reports you have submitted.">
        <Link to="/user/report" className="btn btn-primary btn-sm"><Plus size={16} /> New Report</Link>
      </PageHeader>

      <section className="stat-grid">
        <StatCard icon={FileText} label="Total Reports" value={reports.length} tone="blue" />
        <StatCard icon={Clock} label="Pending" value={count("pending")} tone="amber" />
        <StatCard icon={CircleCheck} label="Resolved" value={count("resolved")} tone="green" />
      </section>

      <div className="toolbar">
        <label className="search-field">
          <Search size={16} />
          <input type="text" placeholder="Search by ID, location or category..." value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search reports" />
        </label>
        <select className="select-sm" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status">
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Under Review">Under Review</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="card">
          <EmptyState icon={FileText} title="No reports found" text={reports.length === 0 ? "You haven't submitted any reports yet." : "Try changing your search or status filter."}>
            {reports.length === 0 && <Link to="/user/report" className="btn btn-primary"><Plus size={16} /> Submit Your First Report</Link>}
          </EmptyState>
        </div>
      ) : (
        <div className="report-list">
          {filtered.map((r) => (
            <article className="report-item" key={r.id}>
              <ReportThumb report={r} className="report-item-photo" />
              <div className="report-item-body">
                <div className="report-item-title">
                  <h3>{r.type || "Road Damage"}</h3>
                  <SeverityBadge level={r.severity || "Low"} />
                </div>
                <div className="report-meta">
                  <span><MapPin size={13} /> {r.location || "Location not provided"}</span>
                  <span><CalendarDays size={13} /> {r.date || "Date unavailable"}</span>
                </div>
                <div className="report-meta">
                  <span className="mono">{r.id}</span>
                  <span>Hazard score: <strong>{r.score ?? "N/A"}</strong></span>
                </div>
                <div className="report-item-foot">
                  <StatusBadge status={r.status} />
                  <Link to={`/user/track?id=${r.id}`} className="link-arrow">Track Report <ArrowUpRight size={14} /></Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FileText, Clock, Activity, CircleCheck, TriangleAlert, ArrowUpRight, MapPin } from "lucide-react";
import StatCard from "../../components/StatCard.jsx";
import SeverityBadge from "../../components/SeverityBadge.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import HazardDetailModal from "../../components/HazardDetailModal.jsx";
import useReports from "../../hooks/useReports.js";
import { isHighPriority } from "../../utils/reportHelpers.js";

export default function AdminDashboard() {
  const reports = useReports();
  const [openId, setOpenId] = useState(null);

  const total = reports.length;
  const count = (status) => reports.filter((r) => r.status === status).length;
  const resolved = count("Resolved");
  const highPriority = reports.filter(isHighPriority).length;

  const recent = useMemo(
    () => [...reports].sort((a, b) => (b.createdAt || new Date(b.date || 0)) - (a.createdAt || new Date(a.date || 0))).slice(0, 6),
    [reports]
  );

  return (
    <>
      <section className="kpi-grid cols-4">
        <StatCard icon={FileText} label="Total Reports" value={total} hint="All submitted reports" tone="blue" />
        <StatCard icon={Clock} label="Pending Reports" value={count("Pending") + count("Under Review")} hint="Awaiting review" tone="amber" />
        <StatCard icon={Activity} label="In Progress" value={count("In Progress")} hint="Currently being handled" tone="cyan" />
        <StatCard icon={CircleCheck} label="Resolved" value={resolved} hint="Successfully completed" tone="green" />
      </section>

      <section className="kpi-grid cols-3">
        <Link to="/admin/priority" className="kpi-card">
          <span>High Priority Hazards (score ≥ 80)</span>
          <strong className="kpi-error">{highPriority}</strong>
          <small>Open the repair queue <ArrowUpRight size={12} style={{ verticalAlign: "middle" }} /></small>
        </Link>
        <div className="kpi-card">
          <span>Resolution Rate</span>
          <strong className="kpi-ok">{total === 0 ? "0%" : `${Math.round((resolved / total) * 100)}%`}</strong>
          <small>{resolved} of {total} reports resolved</small>
        </div>
        <Link to="/admin/verification" className="kpi-card">
          <span>Citizen Confirmations</span>
          <strong className="kpi-primary">{reports.reduce((sum, r) => sum + r.confirmations, 0)}</strong>
          <small>See community verification <ArrowUpRight size={12} style={{ verticalAlign: "middle" }} /></small>
        </Link>
      </section>

      <section className="card card-flush">
        <div className="card-head">
          <div>
            <h2>Recent Reports</h2>
            <p className="muted" style={{ fontSize: 12 }}>Latest citizen-submitted road hazard reports.</p>
          </div>
          <Link to="/admin/reports">See all</Link>
        </div>

        {recent.length === 0 ? (
          <EmptyState icon={FileText} title="No reports available" text="Citizen reports will appear here when submitted." />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr><th>Report ID</th><th>Hazard Type</th><th>Location</th><th>Severity</th><th>Urgency</th><th>Status</th></tr>
              </thead>
              <tbody>
                {recent.map((r) => (
                  <tr key={r.id}>
                    <td><button type="button" className="row-link" onClick={() => setOpenId(r.id)}>{r.id}</button></td>
                    <td>{r.type || "Road Damage"}</td>
                    <td><span className="cell-icon"><MapPin size={14} /> {r.location || "Location unavailable"}</span></td>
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

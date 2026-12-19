import { Link } from "react-router-dom";
import { ClipboardList, Clock, Wrench, CircleCheck, Camera, ClipboardCheck, Activity, User, MapPin, ArrowUpRight } from "lucide-react";
import StatCard from "../../components/StatCard.jsx";
import SeverityBadge from "../../components/SeverityBadge.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import ReportThumb from "../../components/ReportThumb.jsx";
import useReports from "../../hooks/useReports.js";
import { getProfile } from "../../services/api.js";

export default function UserDashboard() {
  const reports = useReports();
  const firstName = getProfile().fullName.split(" ")[0];

  const count = (status) => reports.filter((r) => r.status === status).length;
  const active = count("Pending") + count("Under Review");

  return (
    <>
      <section className="welcome">
        <div>
          <h1>Welcome back, {firstName}</h1>
          <p>See the status of your road damage reports, or report a new hazard.</p>
        </div>
        <Link to="/user/report" className="btn btn-primary btn-block">
          <Camera size={18} /> Report Road Damage
        </Link>
      </section>

      <section className="stat-grid cols-4">
        <StatCard icon={ClipboardList} label="Total Reports" value={reports.length} hint="All time" tone="blue" />
        <StatCard icon={Clock} label="Waiting for review" value={active} hint="Pending or under review" tone="amber" />
        <StatCard icon={Wrench} label="In Progress" value={count("In Progress")} hint="Repair under way" tone="cyan" />
        <StatCard icon={CircleCheck} label="Resolved" value={count("Resolved")} hint="Fixed by authority" tone="green" />
      </section>

      <section className="quick-links" aria-label="Quick links">
        <Link to="/user/my-reports" className="quick-link"><ClipboardCheck size={20} /> My Reports</Link>
        <Link to="/user/track" className="quick-link"><Activity size={20} /> Track Status</Link>
        <Link to="/user/profile" className="quick-link"><User size={20} /> Profile</Link>
      </section>

      <section>
        <div className="card-head">
          <h2>Recent Reports</h2>
          <Link to="/user/my-reports">View all</Link>
        </div>
        <div className="report-list">
          {reports.slice(0, 5).map((r) => (
            <article className="report-item" key={r.id}>
              <ReportThumb report={r} className="report-item-photo" />
              <div className="report-item-body">
                <div className="report-item-title">
                  <h3>{r.type}</h3>
                  <SeverityBadge level={r.severity} />
                </div>
                <div className="report-meta">
                  <span><MapPin size={13} /> {r.location}</span>
                </div>
                <div className="report-item-foot">
                  <span className="mono muted">{r.id}</span>
                  <StatusBadge status={r.status} />
                </div>
                <Link to={`/user/track?id=${r.id}`} className="link-arrow">Track report <ArrowUpRight size={14} /></Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <p className="demo-note">Sample data for demonstration. Urgency scores here are demo (simulated) values.</p>
    </>
  );
}

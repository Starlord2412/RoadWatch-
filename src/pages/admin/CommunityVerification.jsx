import { useState } from "react";
import { Link } from "react-router-dom";
import { BadgeCheck, Users } from "lucide-react";
import ReportThumb from "../../components/ReportThumb.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import HazardDetailModal from "../../components/HazardDetailModal.jsx";
import useReports from "../../hooks/useReports.js";
import { approveVerification } from "../../services/api.js";

const READY_AT = 10; // confirmations needed before the authority can sign off

export default function CommunityVerification() {
  const reports = useReports();
  const [openId, setOpenId] = useState(null);

  const totalConfirmations = reports.reduce((sum, r) => sum + r.confirmations, 0);
  const merged = reports.reduce((sum, r) => sum + (r.duplicates || 0), 0);
  const ready = reports.filter((r) => r.confirmations >= READY_AT && !r.verified && r.status !== "Resolved").length;

  // Reports with the most citizen backing first
  const clusters = reports.filter((r) => r.confirmations >= READY_AT && r.status !== "Resolved").sort((a, b) => b.confirmations - a.confirmations);

  return (
    <>
      <section className="kpi-grid cols-3">
        <div className="kpi-card">
          <span>Citizen Confirmations</span>
          <strong>{totalConfirmations.toLocaleString()}</strong>
          <small>Across {reports.length} incidents</small>
        </div>
        <div className="kpi-card">
          <span>Duplicates Merged</span>
          <strong className="kpi-teal">{merged}</strong>
          <small>Within a 50 m radius</small>
        </div>
        <div className="kpi-card">
          <span>Ready for Authority Sign-Off</span>
          <strong className="kpi-primary">{ready}</strong>
          <small>≥ {READY_AT} citizen confirmations</small>
        </div>
      </section>

      <section className="card card-flush">
        <div className="card-head">
          <h2>High-Corroboration Clusters</h2>
          <Link to="/user/verify">Open Citizen View</Link>
        </div>
        {clusters.length === 0 ? (
          <EmptyState icon={Users} title="No clusters yet" text={`Reports with ${READY_AT} or more citizen confirmations appear here.`} />
        ) : (
          clusters.map((r) => (
            <div className="cluster-row" key={r.id}>
              <div className="cluster-main">
                <ReportThumb report={r} />
                <div>
                  <div className="id-line">
                    <span className="mono" style={{ color: "var(--primary)" }}>{r.id}</span>
                    <span className="pill pill-teal">{r.confirmations} Confirmations</span>
                  </div>
                  <h3>{r.type} — {r.location}</h3>
                  <p>{r.duplicates || 0} duplicate submissions merged • Last confirmed {r.lastConfirmed || "recently"}</p>
                </div>
              </div>
              <div className="toolbar">
                <button type="button" className="btn btn-outline btn-sm" onClick={() => setOpenId(r.id)}>Review</button>
                {r.verified ? (
                  <button type="button" className="btn btn-teal btn-sm" disabled><BadgeCheck size={15} /> Authority Verified</button>
                ) : (
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => approveVerification(r.id)}>Approve Official Verification</button>
                )}
              </div>
            </div>
          ))
        )}
      </section>

      <HazardDetailModal report={reports.find((r) => r.id === openId) || null} onClose={() => setOpenId(null)} canEdit />
    </>
  );
}

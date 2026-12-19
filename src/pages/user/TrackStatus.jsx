import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SearchX, FileText, ClipboardCheck, Wrench, CircleCheck, MapPin, CalendarDays, RefreshCw } from "lucide-react";
import PageHeader from "../../components/PageHeader.jsx";
import SeverityBadge from "../../components/SeverityBadge.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import EmptyState from "../../components/EmptyState.jsx";
import useReports from "../../hooks/useReports.js";
import { findReportById } from "../../services/api.js";

// The four stages of a report
const STEPS = [
  { label: "Report Submitted", text: "Your report was received.", icon: FileText },
  { label: "Pending Review", text: "Waiting for an engineer to verify the damage.", icon: ClipboardCheck },
  { label: "Repair In Progress", text: "A repair crew has been assigned.", icon: Wrench },
  { label: "Resolved", text: "The road has been repaired.", icon: CircleCheck },
];

// Which stage each status is currently at
const STATUS_STEP = { Pending: 1, "Under Review": 1, "In Progress": 2, Resolved: 3 };

// done = finished, current = happening now, todo = not reached yet
function stepState(index, current) {
  if (index < current || current === 3) return "done";
  return index === current ? "current" : "todo";
}

// One small "label + value" box
function Info({ icon: Icon, label, children }) {
  return (
    <div className="info-item">
      <span>{Icon && <Icon size={14} />} {label}</span>
      <strong>{children}</strong>
    </div>
  );
}

export default function TrackStatus() {
  // If the address has ?id=RW-NGP-4082, search for it straight away
  const [params] = useSearchParams();
  const startId = params.get("id") || "";
  const reports = useReports(); // keeps the page fresh when an admin changes a status

  const [query, setQuery] = useState(startId);
  const [searchedId, setSearchedId] = useState(startId);
  const [error, setError] = useState("");

  const examples = reports.slice(0, 4);
  // Look the report up every render so admin status changes show up
  const report = searchedId ? reports.find((r) => r.id.toUpperCase() === searchedId.trim().toUpperCase()) || findReportById(searchedId) : null;

  function runSearch(id) {
    setQuery(id);
    setError("");
    setSearchedId(id);
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (query.trim().length < 3) {
      setError("Enter a Report ID, for example RW-NGP-4082.");
      return;
    }
    runSearch(query);
  }

  const current = report ? STATUS_STEP[report.status] ?? 1 : 0;

  return (
    <>
      <PageHeader title="Track Report Status" subtitle="Enter your Report ID to see where your road damage report stands." />

      <section className="card">
        <form onSubmit={handleSubmit} noValidate className="search-form">
          <label className="search-field">
            <Search size={16} />
            <input type="text" placeholder="Enter Report ID (e.g. RW-NGP-4082)" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Report ID" />
          </label>
          <button type="submit" className="btn btn-primary"><Search size={16} /> Track Report</button>
        </form>
        {error && <p className="field-error">{error}</p>}
        <div className="example-row">
          <span>Try one:</span>
          {examples.map((r) => (
            <button key={r.id} type="button" className="chip-btn" onClick={() => runSearch(r.id)}>{r.id}</button>
          ))}
        </div>
      </section>

      {searchedId && !report && (
        <section className="card">
          <EmptyState icon={SearchX} title="No report found" text="We could not find a report with that ID. Check the ID and try again." />
        </section>
      )}

      {report && (
        <>
          <section className="card">
            <div className="card-head">
              <h2>Report Information</h2>
              <StatusBadge status={report.status} />
            </div>
            <div className="info-grid">
              <Info label="Report ID"><span className="mono">{report.id}</span></Info>
              <Info label="Damage type">{report.type}</Info>
              <Info icon={MapPin} label="Location">{report.location}</Info>
              <Info label="Severity"><SeverityBadge level={report.severity} /></Info>
              <Info label="Traffic level">{report.traffic}</Info>
              <Info label="Urgency score">{report.score} / 100</Info>
              <Info icon={CalendarDays} label="Submitted on">{report.date}</Info>
              <Info icon={RefreshCw} label="Latest update">{report.updated || report.date}</Info>
            </div>
            <p className="demo-note" style={{ marginTop: 12 }}>Severity and urgency score are demo (simulated) values.</p>
          </section>

          <section className="card">
            <div className="card-head"><h2>Progress Timeline</h2></div>
            <ol className="timeline">
              {STEPS.map((step, index) => {
                const state = stepState(index, current);
                const Icon = step.icon;
                return (
                  <li key={step.label} className={"tl-step " + state}>
                    <span className="tl-dot"><Icon size={18} /></span>
                    <div>
                      <strong>{step.label}</strong>
                      <p>{step.text}</p>
                      {state === "current" && <span className="tl-now">Current stage</span>}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        </>
      )}
    </>
  );
}

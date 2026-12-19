import { Link } from "react-router-dom";
import { Home, ShieldCheck, Camera, Map as MapIcon, ClipboardList, TriangleAlert, CircleCheck, Search, Gauge } from "lucide-react";
import Logo from "../../components/Logo.jsx";
import StatCard from "../../components/StatCard.jsx";
import { getAllReports } from "../../services/api.js";

const STEPS = [
  { icon: Camera, tone: "tone-blue", title: "1. Report", text: "Snap a photo and pin the Nagpur location" },
  { icon: Search, tone: "tone-cyan", title: "2. Analyze", text: "AI classifies the damage and severity" },
  { icon: Gauge, tone: "tone-blue", title: "3. Prioritize", text: "Ranked by traffic and urgency score" },
];

export default function Landing() {
  // Numbers come from the reports stored in this demo
  const reports = getAllReports();
  const resolved = reports.filter((r) => r.status === "Resolved").length;
  const active = reports.length - resolved;
  const top = [...reports].filter((r) => r.status !== "Resolved").sort((a, b) => b.score - a.score)[0];

  return (
    <div className="landing-page">
      <header className="site-header">
        <div className="site-row">
          <Logo subtitle="Nagpur Civic" />
          <nav className="site-nav" aria-label="Main">
            <a href="#how-it-works">How it works</a>
            <a href="#live">Live monitoring</a>
          </nav>
          <div className="site-actions">
            <Link to="/login?role=admin" className="chip chip-blue">Authority</Link>
            <Link to="/role" className="btn btn-primary btn-sm">Get Started</Link>
          </div>
        </div>
      </header>

      <main className="landing">
        <section className="hero" id="home">
          <div className="hero-copy">
            <span className="live-badge"><i></i> Nagpur Live Monitoring</span>
            <h1>Safer Roads Start With Your Report.</h1>
            <p>
              Photograph potholes or surface cracks in Nagpur. RoadWatch assesses visual severity
              and routes high-urgency hazards to municipal engineers.
            </p>
            <div className="hero-buttons">
              <Link to="/login?role=user" className="btn btn-primary"><Camera size={18} /> Report Road Damage</Link>
              <Link to="/login?role=user" className="btn btn-outline"><MapIcon size={18} /> Explore Hazard Map</Link>
            </div>
          </div>

          <div className="map-preview" id="live">
            <div className="map-preview-head">
              <span>Nagpur Hazard Map</span>
              <span className="mono muted">21.14° N, 79.08° E</span>
            </div>
            <div className="map-preview-body">
              <svg viewBox="0 0 360 192" role="img" aria-label="Preview of the Nagpur hazard map">
                <rect width="360" height="192" fill="#F1F5F9" />
                <path d="M 0 72 L 360 72" stroke="#CBD5E1" strokeWidth="10" />
                <path d="M 0 138 L 360 138" stroke="#CBD5E1" strokeWidth="8" />
                <path d="M 110 0 L 110 192" stroke="#CBD5E1" strokeWidth="10" />
                <path d="M 240 0 L 240 192" stroke="#CBD5E1" strokeWidth="12" />
                <circle cx="240" cy="72" r="8" fill="#DC2626" stroke="#fff" strokeWidth="2" />
                <circle cx="110" cy="72" r="8" fill="#DC2626" stroke="#fff" strokeWidth="2" />
                <circle cx="175" cy="138" r="7" fill="#A56A07" stroke="#fff" strokeWidth="2" />
                <circle cx="240" cy="158" r="6" fill="#12883E" stroke="#fff" strokeWidth="2" />
              </svg>
              {top && (
                <div className="map-preview-tag">
                  <span>{top.location}</span>
                  <span className="mono" style={{ color: "var(--error)" }}>Urgency {top.score}</span>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="landing-stats" aria-label="Report numbers">
          <StatCard icon={ClipboardList} label="Total Citizen Reports" value={reports.length} tone="blue" />
          <StatCard icon={TriangleAlert} label="Active Hazards" value={active} tone="amber" />
          <StatCard icon={CircleCheck} label="Resolved Incidents" value={resolved} tone="green" />
        </section>

        <section id="how-it-works">
          <h2 className="section-title">How It Works</h2>
          <div className="how-list">
            {STEPS.map(({ icon: Icon, tone, title, text }) => (
              <div className="how-item" key={title}>
                <span className={`how-icon ${tone}`}><Icon size={18} /></span>
                <div>
                  <strong>{title}</strong>
                  <span>{text}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <nav className="bottom-nav landing-nav" aria-label="Mobile navigation">
        <a href="#home" className="active"><Home size={20} /><span>Home</span></a>
        <Link to="/login?role=user"><Camera size={20} /><span>Report</span></Link>
        <Link to="/login?role=user"><ShieldCheck size={20} /><span>Verify</span></Link>
        <Link to="/login?role=user"><MapIcon size={20} /><span>Map</span></Link>
      </nav>

      <footer className="site-footer">
        <p>© 2026 RoadWatch · Building Safer Roads Together.</p>
        <p>Demo project. Reports and AI results on this site are sample data.</p>
      </footer>
    </div>
  );
}

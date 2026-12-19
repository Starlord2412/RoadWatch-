import { useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, CartesianGrid } from "recharts";
import { FileText, TriangleAlert, Clock, CircleCheck } from "lucide-react";
import PageHeader from "../../components/PageHeader.jsx";
import StatCard from "../../components/StatCard.jsx";
import useReports from "../../hooks/useReports.js";

const DAY = 864e5;
const SEVERITY_COLORS = { Critical: "#991B1B", High: "#DC2626", Medium: "#A56A07", Low: "#12883E" };
const STATUS_COLORS = { Pending: "#A56A07", "Under Review": "#1D4ED8", "In Progress": "#0F2D6B", Resolved: "#12883E" };

function reportTime(r) {
  const t = r.createdAt || new Date(r.date).getTime();
  return Number.isNaN(t) ? null : t;
}

export default function Analytics() {
  const reports = useReports();
  const total = reports.length;
  const count = (key, value) => reports.filter((r) => r[key] === value).length;
  const resolved = count("status", "Resolved");

  // Reports per day for the 10 days ending at the newest report
  const daily = useMemo(() => {
    const times = reports.map(reportTime).filter(Boolean);
    if (times.length === 0) return [];
    const end = new Date(Math.max(...times));
    end.setHours(0, 0, 0, 0);
    return Array.from({ length: 10 }, (_, i) => {
      const day = new Date(end.getTime() - (9 - i) * DAY);
      const n = reports.filter((r) => {
        const t = reportTime(r);
        return t && new Date(t).toDateString() === day.toDateString();
      }).length;
      return { day: day.toLocaleDateString("en-US", { month: "short", day: "numeric" }), reports: n };
    });
  }, [reports]);

  const severityData = Object.keys(SEVERITY_COLORS)
    .map((name) => ({ name, value: count("severity", name) }))
    .filter((d) => d.value > 0);

  const statusData = Object.keys(STATUS_COLORS).map((name) => ({ name, value: count("status", name), color: STATUS_COLORS[name] }));

  const categories = useMemo(() => {
    const map = {};
    reports.forEach((r) => { map[r.type || "Other"] = (map[r.type || "Other"] || 0) + 1; });
    return Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 6);
  }, [reports]);
  const maxCategory = Math.max(1, ...categories.map((c) => c.value));

  return (
    <>
      <PageHeader eyebrow="Data insights" title="Analytics Report" subtitle="Road hazard trends and resolution performance, calculated from the demo reports in this browser." />

      <section className="kpi-grid cols-4">
        <StatCard icon={FileText} label="Total Reports" value={total} tone="blue" />
        <StatCard icon={TriangleAlert} label="High / Critical" value={count("severity", "High") + count("severity", "Critical")} tone="red" />
        <StatCard icon={Clock} label="Pending Reports" value={count("status", "Pending")} tone="amber" />
        <StatCard icon={CircleCheck} label="Resolved" value={resolved} hint={`${total ? Math.round((resolved / total) * 100) : 0}% resolution rate`} tone="green" />
      </section>

      <section className="chart-grid">
        <div className="card">
          <div className="card-head"><h2>Reports per Day</h2></div>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={daily} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} interval={1} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="reports" fill="#1D4ED8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-head"><h2>Severity Distribution</h2></div>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={severityData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2} label={({ name, value }) => `${name} ${value}`}>
                  {severityData.map((d) => <Cell key={d.name} fill={SEVERITY_COLORS[d.name]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="chart-grid">
        <div className="card">
          <div className="card-head"><h2>Status Overview</h2></div>
          {statusData.map((s) => (
            <div className="bar-row" key={s.name}>
              <div className="bar-label"><span>{s.name}</span><strong>{s.value}</strong></div>
              <div className="bar-track"><div className="bar-fill" style={{ width: `${total ? (s.value / total) * 100 : 0}%`, background: s.color }} /></div>
            </div>
          ))}
        </div>
        <div className="card">
          <div className="card-head"><h2>Top Hazard Categories</h2></div>
          {categories.map((c) => (
            <div className="bar-row" key={c.name}>
              <div className="bar-label"><span>{c.name}</span><strong>{c.value} reports</strong></div>
              <div className="bar-track"><div className="bar-fill" style={{ width: `${(c.value / maxCategory) * 100}%` }} /></div>
            </div>
          ))}
        </div>
      </section>

      <p className="demo-note">Demonstration statistics from sample data and this browser’s LocalStorage, not live municipal or AI-generated insights.</p>
    </>
  );
}

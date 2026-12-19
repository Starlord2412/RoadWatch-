import { useState } from "react";
import { Save, CircleCheck } from "lucide-react";
import PageHeader from "../../components/PageHeader.jsx";
import { getSettings, saveSettings } from "../../services/api.js";

const ZONES = ["Zone 4 — Dhantoli / Ajni", "Zone 1 — Dharampeth", "Zone 6 — Gandhibagh"];
const THRESHOLDS = [
  { value: 75, label: "75% (Recommended)" },
  { value: 80, label: "80% (Strict)" },
  { value: 65, label: "65% (Lenient)" },
];
const WEIGHTS = [
  { key: "severity", label: "AI Visual Severity" },
  { key: "traffic", label: "Traffic Intensity" },
  { key: "confirmations", label: "Citizen Confirmations" },
];

export default function Settings() {
  const [settings, setSettings] = useState(getSettings());
  const [saved, setSaved] = useState(false);

  const total = Object.values(settings.weights).reduce((a, b) => a + b, 0);
  const valid = total === 100;

  function change(patch) {
    setSettings((prev) => ({ ...prev, ...patch }));
    setSaved(false);
  }

  function changeWeight(key, value) {
    change({ weights: { ...settings.weights, [key]: Number(value) } });
  }

  function handleSave() {
    if (!valid) return;
    saveSettings(settings);
    setSaved(true);
  }

  return (
    <>
      <PageHeader title="Authority Settings" subtitle="These settings are saved in this browser and used by the demo.">
        {saved ? (
          <span className="btn btn-teal"><CircleCheck size={16} /> Configuration Saved</span>
        ) : (
          <button type="button" className="btn btn-primary" onClick={handleSave} disabled={!valid}><Save size={16} /> Save Configuration</button>
        )}
      </PageHeader>

      <section className="card stack">
        <div>
          <h2>Composite Urgency Scoring Weights</h2>
          <p className="muted">Configure how RoadWatch computes the 0–100 urgency score for Nagpur incidents. Applies to reports submitted after saving.</p>
        </div>
        <div className="weight-grid">
          {WEIGHTS.map(({ key, label }) => (
            <label className="weight-tile" key={key}>
              <span>{label}</span>
              <strong>{settings.weights[key]}%</strong>
              <input type="range" min="0" max="100" step="5" value={settings.weights[key]} onChange={(e) => changeWeight(key, e.target.value)} aria-label={label} />
            </label>
          ))}
        </div>
        <p className={valid ? "muted" : "field-error"}>
          Total: <strong>{total}%</strong> {valid ? "" : "— the three weights must add up to 100% before you can save."}
        </p>
      </section>

      <section className="card stack">
        <h2>Zone &amp; AI Triage Rules</h2>
        <div className="two-col">
          <label className="field">
            <span className="field-label">Assigned Nagpur Zone</span>
            <select className="input" value={settings.zone} onChange={(e) => change({ zone: e.target.value })}>
              {ZONES.map((z) => <option key={z}>{z}</option>)}
            </select>
          </label>
          <label className="field">
            <span className="field-label">Auto-Flag AI Confidence Below</span>
            <select className="input" value={settings.confidenceThreshold} onChange={(e) => change({ confidenceThreshold: Number(e.target.value) })}>
              {THRESHOLDS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </label>
        </div>
        <label className="switch-row">
          <div>
            <strong>Duplicate Radius Detection (50m)</strong>
            <span>Prompt citizens to confirm existing hazards within 50 meters instead of creating new tickets.</span>
          </div>
          <input type="checkbox" checked={settings.duplicateRadius} onChange={(e) => change({ duplicateRadius: e.target.checked })} />
        </label>
      </section>
    </>
  );
}

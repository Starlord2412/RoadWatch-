import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { Upload, LocateFixed, ScanSearch, CircleCheck, ArrowLeft, Pencil, Info, Map as MapIcon, Camera, Car, Bike, TrafficCone, Search } from "lucide-react";
import SeverityBadge from "../../components/SeverityBadge.jsx";
import LocationPicker from "../../components/LocationPicker.jsx";
import { analyseImage, DEFECT_TYPES } from "../../utils/aiSimulator.js";
import { calculateHazardScore } from "../../utils/hazardScore.js";
import { makeThumbnail } from "../../utils/reportHelpers.js";
import { addReport, nextReportId } from "../../services/api.js";

const TRAFFIC_LEVELS = [
  { name: "High", icon: TrafficCone },
  { name: "Medium", icon: Car },
  { name: "Low", icon: Bike },
];

export default function ReportDamage() {
  // Which screen is showing: "form", "analysis" or "done"
  const [step, setStep] = useState("form");

  // Form values
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [coords, setCoords] = useState(null);
  const [gpsMessage, setGpsMessage] = useState("");
  const [landmark, setLandmark] = useState("");
  const [traffic, setTraffic] = useState("");
  const [errors, setErrors] = useState({});

  // Results
  const [result, setResult] = useState(null);
  const [reportId, setReportId] = useState("");
  const [saving, setSaving] = useState(false);

  const fileInput = useRef(null);

  // Make a temporary link to show the chosen photo. The returned function cleans it up.
  useEffect(() => {
    if (!file) {
      setPreviewUrl("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function handleFile(event) {
    const chosen = event.target.files[0];
    if (!chosen) return;
    if (!chosen.type.startsWith("image/")) {
      setErrors({ ...errors, photo: "Please choose an image file (JPG or PNG)." });
      return;
    }
    if (chosen.size > 5 * 1024 * 1024) {
      setErrors({ ...errors, photo: "Image is too large. Maximum size is 5 MB." });
      return;
    }
    setErrors({ ...errors, photo: "" });
    setFile(chosen);
  }

  function removePhoto() {
    setFile(null);
    if (fileInput.current) fileInput.current.value = "";
  }

  function pickPoint(lat, lng) {
    setCoords({ lat: Number(lat.toFixed(5)), lng: Number(lng.toFixed(5)) });
    setGpsMessage("");
  }

  function captureGps() {
    if (!navigator.geolocation) {
      setGpsMessage("Your browser does not support GPS. Tap the map to drop a pin.");
      return;
    }
    setGpsMessage("Finding your location...");
    navigator.geolocation.getCurrentPosition(
      (position) => pickPoint(position.coords.latitude, position.coords.longitude),
      () => setGpsMessage("Could not get location. Allow location access, or tap the map and type the landmark below.")
    );
  }

  function validate() {
    const found = {};
    if (!file) found.photo = "Please upload a photo of the damage.";
    if (landmark.trim().length < 3) found.landmark = "Enter a landmark or road name.";
    if (!traffic) found.traffic = "Select the traffic level.";
    return found;
  }

  function handleSubmit(event) {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setResult(analyseImage(file));
    setStep("analysis");
  }

  // The score is worked out fresh each time, so correcting the defect type updates it
  const score = result ? calculateHazardScore(result.defectType, result.severity, traffic, 0) : 0;

  async function confirmReport() {
    setSaving(true);
    const id = nextReportId();
    const photo = await makeThumbnail(file);
    addReport({
      id,
      type: result.defectType,
      location: landmark.trim(),
      severity: result.severity,
      traffic,
      score,
      confidence: result.confidence,
      status: "Pending",
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
      updated: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
      createdAt: Date.now(),
      lat: coords ? coords.lat : null,
      lng: coords ? coords.lng : null,
      confirmations: 0,
      photo,
      demoAnalysis: true,
    });
    setReportId(id);
    setSaving(false);
    setStep("done");
  }

  function startAgain() {
    removePhoto();
    setCoords(null);
    setLandmark("");
    setTraffic("");
    setErrors({});
    setResult(null);
    setGpsMessage("");
    setStep("form");
  }

  /* ---------- Screen 3: success ---------- */
  if (step === "done") {
    return (
      <section className="section-card success-card">
        <span className="success-icon"><CircleCheck size={32} /></span>
        <h1 style={{ fontSize: 22, lineHeight: "28px", fontWeight: 600 }}>Your Road Hazard Report Has Been Submitted.</h1>
        <dl className="summary-list">
          <div><dt>Incident ID</dt><dd className="mono" style={{ color: "var(--primary)" }}>{reportId}</dd></div>
          <div><dt>Category</dt><dd>{result.defectType} ({result.severity})</dd></div>
          <div><dt>Location</dt><dd>{landmark}</dd></div>
          <div><dt>Status</dt><dd><span className="pill status-pending">Pending Verification</span></dd></div>
        </dl>
        <div className="stack-sm" style={{ width: "100%" }}>
          <Link to="/user/map" className="btn btn-primary btn-block"><MapIcon size={18} /> Explore Hazard Map</Link>
          <Link to={`/user/track?id=${reportId}`} className="btn btn-outline btn-block"><Search size={18} /> Track This Report</Link>
          <button className="btn btn-outline btn-block" onClick={startAgain}><Camera size={18} /> Submit Another Report</button>
        </div>
      </section>
    );
  }

  /* ---------- Screen 2: AI analysis ---------- */
  if (step === "analysis") {
    return (
      <>
        <div className="row-between">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setStep("form")}><ArrowLeft size={18} /> AI Analysis</button>
          <span className="pill pill-teal">{result.confidence}% Confidence</span>
        </div>

        <div className="analysis-photo">
          <img src={previewUrl} alt="Uploaded road damage" />
          <div className="detect-box">
            <span className="detect-label">{result.defectType.toUpperCase()} • {result.confidence}%</span>
          </div>
        </div>

        <section className="section-card" style={{ gap: 16 }}>
          <div className="infer-head">
            <div>
              <span className="eyebrow">Engineering Analysis</span>
              <h1>{result.defectType} Detected</h1>
            </div>
            <SeverityBadge level={result.severity} />
          </div>

          <div className="infer-grid">
            <div className="infer-cell"><span>Est. Size</span><strong>{result.sizeText}</strong></div>
            <div className="infer-cell"><span>Visual Depth</span><strong>{result.depthText}</strong></div>
          </div>

          <div className="score-box">
            <span>Hazard urgency score</span>
            <strong>{score}<small> / 100</small></strong>
          </div>

          <div className="alert alert-warning">
            <Info size={18} />
            <p>Estimated depth is derived from visual inference and is not a verified physical measurement.</p>
          </div>

          <div className="stack-sm">
            <span className="field-label">AI Explanation</span>
            <p className="muted">{result.explanation} Traffic level “{traffic}” was used for the urgency score.</p>
            <p className="demo-note">Demo (simulated): this result does not analyse the image yet.</p>
          </div>

          <label className="field">
            <span className="field-label"><Pencil size={12} /> Correct the defect type if needed</span>
            <select className="input" value={result.defectType} onChange={(e) => setResult({ ...result, defectType: e.target.value })}>
              {DEFECT_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>

          <div className="actions">
            <button className="btn btn-primary btn-block" onClick={confirmReport} disabled={saving}>
              <CircleCheck size={18} /> {saving ? "Submitting..." : "Confirm Analysis & Submit"}
            </button>
            <button className="btn btn-outline btn-block" onClick={() => setStep("form")} disabled={saving}>
              <ArrowLeft size={16} /> Back to edit
            </button>
          </div>
        </section>
      </>
    );
  }

  /* ---------- Screen 1: form ---------- */
  return (
    <form className="report-form" onSubmit={handleSubmit} noValidate>
      <div>
        <h1 style={{ fontSize: 22, lineHeight: "28px", fontWeight: 600 }}>Submit Road Damage</h1>
        <p className="muted">Add a photo, drop a pin on the map and choose the traffic level.</p>
      </div>

      {/* A. Photo */}
      <section className="section-card">
        <div className="row-between">
          <h2>A. Road Photo</h2>
          <span className={previewUrl ? "pill sev-low" : "pill pill-muted"}>{previewUrl ? "Uploaded" : "Empty"}</span>
        </div>
        {previewUrl ? (
          <div className="photo-box">
            <img src={previewUrl} alt="Selected road damage" />
            <div className="photo-bar">
              <span className="mono">{file.name} • {(file.size / 1024 / 1024).toFixed(1)} MB</span>
              <span className="toolbar">
                <label className="btn btn-outline btn-sm" style={{ cursor: "pointer" }}>
                  Replace
                  <input type="file" accept="image/*" onChange={handleFile} hidden />
                </label>
                <button type="button" className="btn btn-danger btn-sm" onClick={removePhoto}>Remove</button>
              </span>
            </div>
          </div>
        ) : (
          <label className="dropzone">
            <Upload size={28} />
            <strong>Tap to upload road photo</strong>
            <span>JPG or PNG, up to 5 MB</span>
            <input ref={fileInput} type="file" accept="image/*" onChange={handleFile} hidden />
          </label>
        )}
        {errors.photo && <p className="field-error">{errors.photo}</p>}
      </section>

      {/* B. Location */}
      <section className="section-card">
        <div className="row-between">
          <h2>B. Location</h2>
          <button type="button" className="chip" onClick={captureGps}><LocateFixed size={14} /> Current GPS</button>
        </div>
        <div style={{ position: "relative" }}>
          <LocationPicker coords={coords} onPick={pickPoint} />
          {coords && <span className="coord-tag mono">{coords.lat.toFixed(4)}° N, {coords.lng.toFixed(4)}° E</span>}
        </div>
        <p className="demo-note">{gpsMessage || (coords ? "Pin placed. Tap the map to move it." : "Tap the map to drop a pin, or use Current GPS.")}</p>

        <label className="field">
          <span className="field-label">Landmark / Road</span>
          <input
            id="landmark"
            className={errors.landmark ? "input invalid" : "input"}
            placeholder="e.g. Wardha Road, Ajni Square, Nagpur"
            value={landmark}
            onChange={(e) => setLandmark(e.target.value)}
          />
        </label>
        {errors.landmark && <p className="field-error">{errors.landmark}</p>}
      </section>

      {/* C. Traffic */}
      <section className="section-card">
        <h2>C. Traffic Intensity</h2>
        <div className="traffic-grid" role="radiogroup" aria-label="Traffic intensity">
          {TRAFFIC_LEVELS.map(({ name, icon: Icon }) => (
            <button
              key={name}
              type="button"
              role="radio"
              aria-checked={traffic === name}
              className={traffic === name ? "traffic-card selected" : "traffic-card"}
              onClick={() => setTraffic(name)}
            >
              <Icon size={20} />
              {name}
            </button>
          ))}
        </div>
        {errors.traffic && <p className="field-error">{errors.traffic}</p>}
      </section>

      <button type="submit" className="btn btn-primary btn-block" style={{ minHeight: 48 }}>
        <ScanSearch size={18} /> Submit Hazard Report
      </button>
    </form>
  );
}

// Shows a colored pill for a severity level: Low, Medium, High or Critical.
// The colors come from the CSS classes sev-low, sev-medium, sev-high,
// sev-critical and sev-unknown.
const KNOWN_LEVELS = ["low", "medium", "high", "critical"];

export default function SeverityBadge({ level }) {
  // Handle missing values (undefined, null, empty) and non-string values safely.
  const text = typeof level === "string" ? level.trim() : "";
  const key = text.toLowerCase();

  // Use the matching class if the level is known, otherwise a neutral one.
  const modifier = KNOWN_LEVELS.includes(key) ? key : "unknown";
  const label = text || "Unknown";

  return <span className={`pill sev-${modifier}`}>{label}</span>;
}

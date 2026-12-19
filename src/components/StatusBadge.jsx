// Colored pill for a report status: Pending, Under Review, In Progress, Resolved
export default function StatusBadge({ status }) {
  const text = status || "Pending";
  const key = text.toLowerCase().replace(/\s+/g, "-");
  return <span className={`pill status-${key}`}>{text}</span>;
}

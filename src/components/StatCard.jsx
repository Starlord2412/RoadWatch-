// A small summary card: label, big number, hint text and an icon on the right
export default function StatCard({ icon: Icon, label, value, hint, tone = "blue" }) {
  return (
    <article className="stat-card">
      <div>
        <span className="stat-label">{label}</span>
        <strong className="stat-value">{value}</strong>
        {hint && <small className="stat-hint">{hint}</small>}
      </div>
      {Icon && (
        <span className={`stat-icon tone-${tone}`}>
          <Icon size={20} />
        </span>
      )}
    </article>
  );
}

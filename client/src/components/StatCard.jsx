export default function StatCard({ label, number, suffix }) {
  return (
    <article className="stat-card">
      <p className="stat-label">{label}</p>
      <p className="stat-value">
        {number}
        {suffix && <span className="stat-suffix">{suffix}</span>}
      </p>
    </article>
  );
}

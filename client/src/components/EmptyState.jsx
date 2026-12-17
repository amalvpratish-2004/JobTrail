export default function EmptyState({ title = 'No applications yet', children, action }) {
  return (
    <section className="empty-state">
      <div className="empty-icon" aria-hidden="true">✦</div>
      <h2>{title}</h2>
      <p className="muted">{children || 'Add an application to start keeping track.'}</p>
      {action}
    </section>
  );
}

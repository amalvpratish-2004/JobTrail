import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';

const previewStatuses = [
  { status: 'wishlist', count: 2 },
  { status: 'applied', count: 4 },
  { status: 'interview', count: 3 },
  { status: 'offer', count: 1 },
  { status: 'rejected', count: 2 },
];

const previewApplications = [
  { company: 'Northwind Labs', role: 'Product Designer', status: 'interview', date: 'May 14' },
  { company: 'Fieldstone', role: 'Frontend Engineer', status: 'applied', date: 'May 12' },
  { company: 'Lumen Health', role: 'UX Researcher', status: 'offer', date: 'May 09' },
  { company: 'Harbor Systems', role: 'Product Manager', status: 'wishlist', date: 'May 06' },
];

const statusLabels = {
  wishlist: 'Wishlist',
  applied: 'Applied',
  interview: 'Interview',
  offer: 'Offer',
  rejected: 'Rejected',
};

export default function AuthLayout({ children }) {
  return (
    <div className="auth-layout">
      <section className="auth-layout-form">
        <Link className="auth-wordmark" to="/" aria-label="JobTrail home">JobTrail</Link>
        <div className="auth-layout-content">{children}</div>
      </section>

      <aside className="auth-preview" aria-hidden="true">
        <div className="auth-preview-content">
          <h2>See where every application stands.</h2>
          <p>Move roles from wishlist to offer and spot follow-ups that are overdue.</p>

          <div className="preview-window">
            <div className="preview-overview">
              <div className="preview-status-bar">
                {previewStatuses.map(({ status, count }) => (
                  <span
                    key={status}
                    className={`preview-status-segment status-${status}`}
                    style={{ flexGrow: count }}
                  />
                ))}
              </div>
              <div className="preview-legend">
                {previewStatuses.map(({ status, count }) => (
                  <span className="preview-legend-item" key={status}>
                    <span className={`preview-legend-dot status-${status}`} />
                    <span>{statusLabels[status]}</span>
                    <strong>{count}</strong>
                  </span>
                ))}
              </div>
            </div>

            <div className="preview-table">
              <div className="preview-table-heading">
                <span>Company and role</span>
                <span>Status</span>
                <span>Date</span>
              </div>
              {previewApplications.map((application) => (
                <div className="preview-table-row" key={application.company}>
                  <div className="preview-company">
                    <strong>{application.company}</strong>
                    <span>{application.role}</span>
                  </div>
                  <StatusBadge status={application.status} />
                  <time>{application.date}</time>
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}

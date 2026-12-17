import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import Loader from '../components/Loader';
import StatusBadge from '../components/StatusBadge';
import useStats from '../hooks/useStats';

export default function Dashboard() {
  const { data, loading, error, refetch } = useStats();

  useEffect(() => {
    document.title = 'Overview – JobTrail';
  }, []);

  if (loading) return <Loader label="Loading your dashboard…" />;

  if (error) {
    return (
      <section className="dashboard-page">
        <div className="dashboard-heading">
          <h1>Overview</h1>
          <Link className="button button-secondary" to="/applications">Applications</Link>
        </div>
        <section className="error-state" role="alert">
          <h2>Couldn’t load your dashboard</h2>
          <p className="muted">{error}</p>
          <button className="button" type="button" onClick={refetch}>Try again</button>
        </section>
      </section>
    );
  }

  if (data.total === 0) {
    return (
      <section className="dashboard-page">
        <div className="dashboard-heading">
          <h1>Overview</h1>
          <Link className="button" to="/applications">Add application</Link>
        </div>
        <EmptyState
          title="No applications yet"
          action={<Link className="button" to="/applications">Add application</Link>}
        >
          Add an application to see your job search overview.
        </EmptyState>
      </section>
    );
  }

  const statuses = ['wishlist', 'applied', 'interview', 'offer', 'rejected'];
  const statusLabels = { wishlist: 'Wishlist', applied: 'Applied', interview: 'Interview', offer: 'Offer', rejected: 'Rejected' };

  return (
    <section className="dashboard-page">
      <div className="dashboard-heading">
        <h1>Overview</h1>
        <Link className="button button-secondary" to="/applications">Applications</Link>
      </div>

      <section className="dashboard-overview" aria-label="Application overview">
        <h2 className="dashboard-section-title">Applications by status</h2>
        <div
          className="status-distribution"
          role="img"
          aria-label={statuses.map((status) => `${statusLabels[status]}: ${data.byStatus[status]}`).join(', ')}
        >
          {statuses.map((status) => data.byStatus[status] > 0 && (
            <span
              key={status}
              className={`status-segment status-${status}`}
              style={{ width: `${(data.byStatus[status] / data.total) * 100}%` }}
            />
          ))}
        </div>

        <ul className="status-legend" aria-label="Applications by status">
          {statuses.map((status) => (
            <li className="status-legend-item" key={status}>
              <StatusBadge status={status}>{statusLabels[status]}</StatusBadge>
              <span className="status-legend-count">{data.byStatus[status]}</span>
            </li>
          ))}
        </ul>

        <dl className="dashboard-metrics">
          <div>
            <dt>Response rate</dt>
            <dd>{data.responseRate}<span>%</span></dd>
          </div>
          <div>
            <dt>Applied this week</dt>
            <dd>{data.appliedThisWeek}</dd>
          </div>
          <div>
            <dt>Overdue follow-ups</dt>
            <dd>{data.overdueFollowUps}</dd>
          </div>
        </dl>
      </section>
    </section>
  );
}

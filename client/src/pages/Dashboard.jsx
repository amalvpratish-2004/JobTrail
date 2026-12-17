import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import Loader from '../components/Loader';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import useStats from '../hooks/useStats';

export default function Dashboard() {
  const { data, loading, error, refetch } = useStats();

  if (loading) return <Loader label="Loading your dashboard…" />;

  if (error) {
    return (
      <section className="error-state" role="alert">
        <h1>Couldn’t load your dashboard</h1>
        <p className="muted">{error}</p>
        <button className="button" type="button" onClick={refetch}>Try again</button>
      </section>
    );
  }

  if (data.total === 0) {
    return (
      <section className="dashboard-page">
        <div className="dashboard-heading">
          <div>
            <p className="eyebrow">YOUR JOB SEARCH</p>
            <h1>Dashboard</h1>
          </div>
          <Link className="button" to="/applications">View applications</Link>
        </div>
        <EmptyState
          title="Start your job search tracker"
          action={<Link className="button" to="/applications">Add your first application</Link>}
        >
          Add an application to see your progress and stats here.
        </EmptyState>
      </section>
    );
  }

  const statusLabels = {
    wishlist: 'Wishlist',
    applied: 'Applied',
    interview: 'Interview',
    offer: 'Offer',
    rejected: 'Rejected',
  };

  return (
    <section className="dashboard-page">
      <div className="dashboard-heading">
        <div>
          <p className="eyebrow">YOUR JOB SEARCH</p>
          <h1>Dashboard</h1>
          <p className="muted">A snapshot of your job search progress.</p>
        </div>
        <Link className="button" to="/applications">View applications</Link>
      </div>

      <div className="stats-grid">
        <StatCard label="Total applications" number={data.total} />
        {Object.entries(statusLabels).map(([status, label]) => (
          <article className="stat-card status-stat-card" key={status}>
            <StatusBadge status={status}>{label}</StatusBadge>
            <p className="stat-value">{data.byStatus[status]}</p>
          </article>
        ))}
        <StatCard label="Response rate" number={data.responseRate} suffix="%" />
        <StatCard label="Applied this week" number={data.appliedThisWeek} />
        <StatCard label="Overdue follow-ups" number={data.overdueFollowUps} />
      </div>
    </section>
  );
}

import { useState } from 'react';
import { updateStatus } from '../api/applicationService';
import StatusBadge from './StatusBadge';

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});
const salaryFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

function formatDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : dateFormatter.format(date);
}

export default function ApplicationCard({ application, onEdit, onDelete, onStatusChanged, onError }) {
  const [savingStatus, setSavingStatus] = useState(false);
  const followUpDate = application.followUpDate ? new Date(application.followUpDate) : null;
  const overdue =
    followUpDate &&
    followUpDate < new Date() &&
    ['applied', 'interview'].includes(application.status);

  async function changeStatus(event) {
    const status = event.target.value;
    setSavingStatus(true);
    try {
      const response = await updateStatus(application._id, status);
      onStatusChanged(response.data);
    } catch (error) {
      onError(error);
    } finally {
      setSavingStatus(false);
    }
  }

  return (
    <article className="application-row" role="row">
      <div className="application-company-cell" role="cell" data-label="Company and role">
        <h2>{application.company}</h2>
        <p className="application-role">{application.role}</p>
        {(application.location || application.jobUrl || application.notes) && (
          <div className="application-extra">
            {application.location && <span>{application.location}</span>}
            {application.jobUrl && (
              <a href={application.jobUrl} target="_blank" rel="noreferrer">View posting</a>
            )}
            {application.notes && <p className="application-notes">{application.notes}</p>}
          </div>
        )}
      </div>
      <div className="application-status-cell" role="cell" data-label="Status">
        <label className={`status-select status-${application.status}`}>
          <span className="sr-only">Change status for {application.company} — {application.role}</span>
          <select value={application.status} disabled={savingStatus} onChange={changeStatus}>
            {['wishlist', 'applied', 'interview', 'offer', 'rejected'].map((status) => (
              <option key={status} value={status}>{status[0].toUpperCase() + status.slice(1)}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="application-applied-cell" role="cell" data-label="Applied">
        {formatDate(application.appliedDate) || <span className="muted">—</span>}
      </div>
      <div className="application-followup-cell" role="cell" data-label="Follow-up">
        {formatDate(application.followUpDate) || <span className="muted">—</span>}
        {overdue && <StatusBadge status="overdue" className="overdue-badge">Overdue</StatusBadge>}
      </div>
      <div className="application-salary-cell" role="cell" data-label="Salary">
        {application.salary != null
          ? salaryFormatter.format(application.salary)
          : <span className="muted">—</span>}
      </div>
      <div className="application-actions-cell" role="cell" data-label="Actions">
        <div className="application-row-actions">
          <button className="table-action-button" type="button" onClick={() => onEdit(application)}>
            Edit
          </button>
          <button className="table-action-button table-action-danger" type="button" onClick={() => onDelete(application)}>
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}

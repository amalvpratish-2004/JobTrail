import { useState } from 'react';
import { updateStatus } from '../api/applicationService';
import StatusBadge from './StatusBadge';

const dateFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });
const salaryFormatter = new Intl.NumberFormat(undefined, {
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
    <article className="application-card">
      <div className="application-card-header">
        <div>
          <h2>{application.role}</h2>
          <p className="muted">{application.company}</p>
        </div>
        <StatusBadge status={application.status} />
      </div>
      {overdue && <StatusBadge status="overdue">Overdue</StatusBadge>}
      <dl className="application-details">
        {application.location && <><dt>Location</dt><dd>{application.location}</dd></>}
        {application.jobUrl && (
          <><dt>Job link</dt><dd><a href={application.jobUrl} target="_blank" rel="noreferrer">View posting</a></dd></>
        )}
        {application.salary != null && (
          <><dt>Salary</dt><dd>{salaryFormatter.format(application.salary)}</dd></>
        )}
        {formatDate(application.appliedDate) && <><dt>Applied</dt><dd>{formatDate(application.appliedDate)}</dd></>}
        {formatDate(application.followUpDate) && <><dt>Follow up</dt><dd>{formatDate(application.followUpDate)}</dd></>}
      </dl>
      {application.notes && <p className="application-notes">{application.notes}</p>}
      <div className="application-card-actions">
        <label className="status-select">
          <span className="sr-only">Change status</span>
          <select value={application.status} disabled={savingStatus} onChange={changeStatus}>
            {['wishlist', 'applied', 'interview', 'offer', 'rejected'].map((status) => (
              <option key={status} value={status}>{status[0].toUpperCase() + status.slice(1)}</option>
            ))}
          </select>
        </label>
        <button className="button button-secondary" type="button" onClick={() => onEdit(application)}>
          Edit
        </button>
        <button className="button button-danger" type="button" onClick={() => onDelete(application)}>
          Delete
        </button>
      </div>
    </article>
  );
}

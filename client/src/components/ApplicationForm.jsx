import { useState } from 'react';
import { create, update } from '../api/applicationService';
import { extractServerErrors } from '../pages/formUtils';

const optionalFields = [
  'location',
  'jobUrl',
  'salary',
  'appliedDate',
  'followUpDate',
  'notes',
];

function toDateInput(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

function initialValues(application) {
  return {
    company: application?.company || '',
    role: application?.role || '',
    status: application?.status || 'wishlist',
    location: application?.location || '',
    jobUrl: application?.jobUrl || '',
    salary: application?.salary == null ? '' : String(application.salary),
    appliedDate: toDateInput(application?.appliedDate),
    followUpDate: toDateInput(application?.followUpDate),
    notes: application?.notes || '',
  };
}

function validate(values) {
  const errors = {};
  if (!values.company.trim()) errors.company = 'Company is required.';
  else if (values.company.trim().length > 100) errors.company = 'Company must be at most 100 characters.';
  if (!values.role.trim()) errors.role = 'Role is required.';
  else if (values.role.trim().length > 100) errors.role = 'Role must be at most 100 characters.';
  if (!['wishlist', 'applied', 'interview', 'offer', 'rejected'].includes(values.status)) {
    errors.status = 'Choose a valid status.';
  }
  if (values.location.length > 100) errors.location = 'Location must be at most 100 characters.';
  if (values.jobUrl) {
    try {
      const url = new URL(values.jobUrl);
      if (!['http:', 'https:'].includes(url.protocol)) errors.jobUrl = 'Use an HTTP or HTTPS URL.';
    } catch {
      errors.jobUrl = 'Enter a valid HTTP or HTTPS URL.';
    }
  }
  if (values.salary !== '' && (!Number.isFinite(Number(values.salary)) || Number(values.salary) < 0)) {
    errors.salary = 'Salary must be a number greater than or equal to 0.';
  }
  for (const field of ['appliedDate', 'followUpDate']) {
    if (values[field] && Number.isNaN(Date.parse(values[field]))) {
      errors[field] = 'Enter a valid date.';
    }
  }
  if (values.notes.length > 1000) errors.notes = 'Notes must be at most 1000 characters.';
  return errors;
}

export default function ApplicationForm({ application, onSaved, onCancel }) {
  const editing = Boolean(application);
  const [values, setValues] = useState(() => initialValues(application));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  function change(field, value) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined, form: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate(values);
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    const payload = {
      company: values.company.trim(),
      role: values.role.trim(),
      status: values.status,
    };
    for (const field of optionalFields) {
      const value = values[field];
      if (editing) {
        payload[field] = field === 'salary' && value !== '' ? Number(value) : value || null;
      } else if (value !== '') {
        payload[field] = field === 'salary' ? Number(value) : value;
      }
    }

    setSaving(true);
    setErrors({});
    try {
      const response = editing
        ? await update(application._id, payload)
        : await create(payload);
      onSaved(response.data);
    } catch (error) {
      const serverError = extractServerErrors(error);
      setErrors({ ...serverError.fields, form: serverError.message });
    } finally {
      setSaving(false);
    }
  }

  const textField = (field, label, props = {}) => (
    <div className="field" key={field}>
      <label htmlFor={`application-${field}`}>{label}</label>
      <input
        id={`application-${field}`}
        name={field}
        value={values[field]}
        onChange={(event) => change(field, event.target.value)}
        aria-invalid={Boolean(errors[field])}
        aria-describedby={errors[field] ? `application-${field}-error` : undefined}
        {...props}
      />
      {errors[field] && (
        <p className="field-error" id={`application-${field}-error`}>{errors[field]}</p>
      )}
    </div>
  );

  return (
    <form className="form application-form" onSubmit={handleSubmit} noValidate>
      {Object.values(errors).some(Boolean) && (
        <div className="form-error" role="alert">
          Please review the highlighted fields.
        </div>
      )}
      {textField('company', 'Company')}
      {textField('role', 'Role')}
      <div className="field">
        <label htmlFor="application-status">Status</label>
        <select
          id="application-status"
          value={values.status}
          onChange={(event) => change('status', event.target.value)}
        >
          {['wishlist', 'applied', 'interview', 'offer', 'rejected'].map((status) => (
            <option key={status} value={status}>{status[0].toUpperCase() + status.slice(1)}</option>
          ))}
        </select>
        {errors.status && <p className="field-error">{errors.status}</p>}
      </div>
      {textField('location', 'Location')}
      {textField('jobUrl', 'Job URL', { type: 'url', placeholder: 'https://…' })}
      {textField('salary', 'Salary', { type: 'number', min: '0', step: 'any' })}
      {textField('appliedDate', 'Applied date', { type: 'date' })}
      {textField('followUpDate', 'Follow-up date', { type: 'date' })}
      <div className="field">
        <label htmlFor="application-notes">Notes</label>
        <textarea
          id="application-notes"
          name="notes"
          rows="4"
          maxLength="1000"
          value={values.notes}
          onChange={(event) => change('notes', event.target.value)}
          aria-invalid={Boolean(errors.notes)}
        />
        {errors.notes && <p className="field-error">{errors.notes}</p>}
      </div>
      {errors.form && <p className="form-error" role="alert">{errors.form}</p>}
      <div className="modal-actions">
        <button className="button button-secondary" type="button" disabled={saving} onClick={onCancel}>
          Cancel
        </button>
        <button className="button" type="submit" disabled={saving}>
          {saving ? 'Saving…' : editing ? 'Save changes' : 'Add application'}
        </button>
      </div>
    </form>
  );
}

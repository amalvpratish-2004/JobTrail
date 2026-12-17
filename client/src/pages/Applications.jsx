import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { list, remove } from '../api/applicationService';
import ApplicationCard from '../components/ApplicationCard';
import ApplicationForm from '../components/ApplicationForm';
import ConfirmModal from '../components/ConfirmModal';
import EmptyState from '../components/EmptyState';
import Filters from '../components/Filters';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';

const initialFilters = { search: '', status: '', sort: 'createdAt_desc' };

const skeletonCells = [
  { cell: 'application-company-cell', widths: ['58%', '36%'] },
  { cell: 'application-status-cell', widths: ['72%'] },
  { cell: 'application-applied-cell', widths: ['64%'] },
  { cell: 'application-followup-cell', widths: ['72%'] },
  { cell: 'application-salary-cell', widths: ['58%'] },
  { cell: 'application-actions-cell', widths: ['56%'] },
];

function ApplicationsSkeleton() {
  return (
    <div className="application-table" role="status" aria-label="Loading applications">
      <div className="application-table-header" aria-hidden="true">
        <div>Company and role</div>
        <div>Status</div>
        <div>Applied</div>
        <div>Follow-up</div>
        <div>Salary</div>
        <div>Actions</div>
      </div>
      {Array.from({ length: 5 }).map((_, rowIndex) => (
        <div className="application-row skeleton-row" key={rowIndex} aria-hidden="true">
          {skeletonCells.map(({ cell, widths }) => (
            <div className={cell} key={cell}>
              {widths.map((width) => (
                <span className="skeleton-block" key={width} style={{ width }} />
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export default function Applications() {
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({ data: [], pagination: null });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [formApplication, setFormApplication] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteApplication, setDeleteApplication] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const loadRequestId = useRef(0);

  const loadApplications = useCallback(async () => {
    const requestId = ++loadRequestId.current;
    setLoading(true);
    setLoadError('');
    try {
      const response = await list({ ...filters, page, limit: 10 });
      if (requestId === loadRequestId.current) {
        setResult({ data: response.data, pagination: response.pagination });
      }
    } catch (error) {
      if (requestId === loadRequestId.current) {
        setLoadError(error.response?.data?.message || 'Could not load applications.');
      }
    } finally {
      if (requestId === loadRequestId.current) setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    document.title = 'Applications – JobTrail';
  }, []);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const changeFilters = useCallback((changes) => {
    setPage(1);
    setFilters((current) => ({ ...current, ...changes }));
  }, []);

  function closeForm() {
    setFormOpen(false);
    setFormApplication(null);
  }

  function handleSaved(saved) {
    closeForm();
    toast.success(formApplication ? 'Application updated.' : 'Application added.');
    if (!formApplication && page !== 1) setPage(1);
    else loadApplications();
    return saved;
  }

  async function confirmDelete() {
    if (!deleteApplication) return;
    setDeleting(true);
    try {
      await remove(deleteApplication._id);
      toast.success('Application deleted.');
      setDeleteApplication(null);
      if (result.data.length === 1 && page > 1) setPage((current) => current - 1);
      else loadApplications();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not delete application.');
    } finally {
      setDeleting(false);
    }
  }

  function handleCardError(error) {
    toast.error(error.response?.data?.message || 'Could not update application status.');
    loadApplications();
  }

  return (
    <section className="applications-page">
      <div className="applications-heading">
        <div>
          <h1>Applications</h1>
        </div>
      </div>

      <div className="application-toolbar">
        <Filters
          status={filters.status}
          search={filters.search}
          sort={filters.sort}
          onChange={changeFilters}
        />
        <button
          className="button"
          type="button"
          onClick={() => {
            setFormApplication(null);
            setFormOpen(true);
          }}
        >
          Add application
        </button>
      </div>

      {loading ? (
        <ApplicationsSkeleton />
      ) : loadError ? (
        <section className="error-state" role="alert">
          <h2>Couldn’t load your applications</h2>
          <p className="muted">{loadError}</p>
          <button className="button" type="button" onClick={loadApplications}>Try again</button>
        </section>
      ) : result.data.length === 0 ? (
        <EmptyState
          title={filters.search || filters.status ? 'No matching applications' : 'No applications yet'}
          action={
            !filters.search && !filters.status ? (
              <button
                className="button"
                type="button"
                onClick={() => {
                  setFormApplication(null);
                  setFormOpen(true);
                }}
              >
                Add application
              </button>
            ) : null
          }
        >
          {filters.search || filters.status
            ? 'Try changing your search or filters.'
            : "Add the first role you've applied to or want to track."}
        </EmptyState>
      ) : (
        <>
          <div className="result-summary">
            {result.pagination.total} {result.pagination.total === 1 ? 'application' : 'applications'}
          </div>
          <div className="application-table" role="table" aria-label="Your applications">
            <div className="application-table-header" role="row">
              <div role="columnheader">Company and role</div>
              <div role="columnheader">Status</div>
              <div role="columnheader">Applied</div>
              <div role="columnheader">Follow-up</div>
              <div role="columnheader">Salary</div>
              <div role="columnheader">Actions</div>
            </div>
            {result.data.map((application) => (
              <ApplicationCard
                key={application._id}
                application={application}
                onEdit={(item) => {
                  setFormApplication(item);
                  setFormOpen(true);
                }}
                onDelete={setDeleteApplication}
                onStatusChanged={() => {
                  toast.success('Status updated.');
                  loadApplications();
                }}
                onError={handleCardError}
              />
            ))}
          </div>
          <Pagination
            page={result.pagination.page}
            totalPages={result.pagination.totalPages}
            onPageChange={setPage}
          />
        </>
      )}

      <Modal
        open={formOpen}
        onClose={closeForm}
        title={formApplication ? 'Edit application' : 'Add application'}
      >
        <ApplicationForm
          key={formApplication?._id || 'new'}
          application={formApplication}
          onSaved={handleSaved}
          onCancel={closeForm}
        />
      </Modal>

      <ConfirmModal
        open={Boolean(deleteApplication)}
        message={
          deleteApplication
            ? `Delete the ${deleteApplication.role} role at ${deleteApplication.company}?`
            : undefined
        }
        confirming={deleting}
        onCancel={() => setDeleteApplication(null)}
        onConfirm={confirmDelete}
      />
    </section>
  );
}

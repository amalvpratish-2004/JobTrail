import Modal from './Modal';

export default function ConfirmModal({
  open,
  title = 'Delete application',
  message = 'This action cannot be undone.',
  confirming = false,
  onCancel,
  onConfirm,
}) {
  return (
    <Modal open={open} onClose={onCancel} title={title}>
      <p className="muted">{message}</p>
      <div className="modal-actions">
        <button className="button button-secondary" type="button" onClick={onCancel}>
          Cancel
        </button>
        <button className="button button-danger" type="button" disabled={confirming} onClick={onConfirm}>
          {confirming ? 'Deleting…' : 'Delete application'}
        </button>
      </div>
    </Modal>
  );
}

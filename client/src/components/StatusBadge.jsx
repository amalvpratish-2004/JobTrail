const statusLabels = {
  wishlist: 'Wishlist',
  applied: 'Applied',
  interview: 'Interview',
  offer: 'Offer',
  rejected: 'Rejected',
};

export default function StatusBadge({ status, children, className = '' }) {
  const label = children || statusLabels[status] || status;
  return <span className={`status-badge status-${status} ${className}`.trim()}>{label}</span>;
}

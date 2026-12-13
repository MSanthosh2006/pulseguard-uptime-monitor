export default function StatusBadge({ status }) {
  const normalized = (status || 'PENDING').toUpperCase();
  const cls =
    normalized === 'UP' || normalized === 'RESOLVED'
      ? 'badge-up'
      : normalized === 'DOWN' || normalized === 'OPEN'
      ? 'badge-down'
      : 'badge-pending';

  return <span className={`badge ${cls}`}>{normalized}</span>;
}

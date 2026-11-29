import { statusLabel } from '@/lib/bookingStatus';

/** A colored status pill ("Pending Approval", "Confirmed", …). */
export function StatusBadge({ status }: { status: string }) {
  return <span className={`bd s-${status}`}>{statusLabel(status)}</span>;
}

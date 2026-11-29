import type { AdminSection } from '@/types/admin';
import type { FinancePeriod } from '@/types/finance';

/** The sidebar buttons: section, tooltip and Lucide icon name. */
export const SECTIONS: readonly { id: AdminSection; title: string; icon: string }[] = [
  { id: 'cal', title: 'Calendar', icon: 'calendar-days' },
  { id: 'bk', title: 'Bookings', icon: 'clipboard-list' },
  { id: 'pr', title: 'Inventory', icon: 'package' },
  { id: 'fin', title: 'Finances', icon: 'wallet' },
];

/** The confirm questions before each booking action. */
export const QUESTIONS = {
  approve: 'Approve this booking? Stock is re-checked first.',
  decline: 'Decline this request? The customer will be emailed.',
  deliver: 'Mark this booking as delivered? The items stay counted as out until it is completed.',
  cancel: 'Cancel this booking? The stock is released.',
  complete:
    'Mark as completed? Only do this once the chairs and tables are picked up. The stock is released.',
} as const;

/** The Booking List's status filter. */
export const STATUS_FILTERS = ['Confirmed', 'Delivered', 'Declined', 'Cancelled', 'Completed'];

/** The Finances "Period" choices. */
export const PERIODS: readonly { value: FinancePeriod; label: string }[] = [
  { value: 'month', label: 'This month' },
  { value: 'last', label: 'Last month' },
  { value: 'year', label: 'This year' },
  { value: '12', label: 'Last 12 months' },
  { value: 'all', label: 'All time' },
];

export const FINANCE_NOTE =
  "Counted on each booking's rental date, using its booking total. Booked revenue = confirmed, delivered and completed bookings. Payments aren't tracked yet, so this is what customers owe, not what has been paid.";

/** The booking table columns (shared by the Booking List and Pending Approval tables). */
export const BOOKING_COLUMNS = [
  'Reference ID',
  'Name',
  'Status',
  'Date of Booking',
  'Rental Date',
  'Date of Return',
  'Delivery Time',
  'No. of Chairs',
  'No. of 4ft Tables',
  'No. of 6ft Tables',
  'Phone',
  'Email',
  'Delivery Address',
  'Total',
];

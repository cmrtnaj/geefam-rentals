import type { FinanceSummary } from '@/lib/finance';
import { periodName } from '@/lib/finance';
import { formatPesoRounded as peso } from '@/lib/money';
import type { FinanceBucket } from '@/types/finance';

function Cells({ label, x, v, n }: { label: string; x: FinanceBucket; v: number; n: number }) {
  return (
    <>
      <td>{label}</td>
      <td>{peso(v)}</td>
      <td>{String(n)}</td>
      <td>{peso(x.done)}</td>
      <td>{peso(x.ahead)}</td>
      <td>{peso(x.pending)}</td>
      <td>{peso(x.lost)}</td>
    </>
  );
}

/** Breakdown table: the chart's numbers, one row per day/month that has any bookings. */
export function FinanceTable({
  summary: { by, rows, tot, booked, bookedN },
}: {
  summary: FinanceSummary;
}) {
  const active = rows.filter((r) => r.c.doneN || r.c.aheadN || r.c.pendingN || r.c.lostN);
  return (
    <table className="ftab" id="ftab">
      <thead>
        <tr>
          <th>{by === 'day' ? 'Day' : 'Month'}</th>
          <th>Booked revenue</th>
          <th>Bookings</th>
          <th>Completed</th>
          <th>Pending</th>
          <th>Awaiting approval</th>
          <th>Declined / cancelled</th>
        </tr>
      </thead>
      <tbody>
        {active.length ? (
          active.map((r) => (
            <tr key={r.k}>
              <Cells label={periodName(r.k, by)} x={r.c} v={r.v} n={r.n} />
            </tr>
          ))
        ) : (
          <tr>
            <td colSpan={7}>No bookings in this period</td>
          </tr>
        )}
      </tbody>
      <tfoot>
        <tr>
          <Cells label="Total" x={tot} v={booked} n={bookedN} />
        </tr>
      </tfoot>
    </table>
  );
}

import { FinanceChart } from '@/components/admin/FinanceChart';
import { FinanceTable } from '@/components/admin/FinanceTable';
import { FinanceTiles } from '@/components/admin/FinanceTiles';
import { FINANCE_NOTE, PERIODS } from '@/data/admin';
import { TODAY } from '@/lib/dates';
import { financeSummary } from '@/lib/finance';
import type { Booking } from '@/types/booking';

interface FinancePanelProps {
  hidden: boolean;
  bookings: Booking[];
  period: string;
  onPeriod: (period: string) => void;
}

/** The Finances section: period choice, summary tiles, bar chart and breakdown table. */
export function FinancePanel({ hidden, bookings, period, onPeriod }: FinancePanelProps) {
  const summary = financeSummary(bookings, period, TODAY);
  return (
    <section className="pg" id="fin" hidden={hidden}>
      <h3 className="t">Finances</h3>
      <div className="row fin-bar">
        <label htmlFor="fp">Period</label>
        <select id="fp" value={period} onChange={(e) => onPeriod(e.target.value)}>
          {PERIODS.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
      </div>
      <p className="inv-note">{FINANCE_NOTE}</p>
      <FinanceTiles summary={summary} />
      <div className="fpanel">
        <h4 id="fct">{'Booked revenue by ' + summary.by}</h4>
        <FinanceChart by={summary.by} rows={summary.rows} />
      </div>
      <h3 className="t">Breakdown</h3>
      <div className="tw">
        <FinanceTable summary={summary} />
      </div>
    </section>
  );
}

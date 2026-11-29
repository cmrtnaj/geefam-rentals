import { formatPesoRounded as peso, plural } from '@/lib/money';
import type { FinanceSummary } from '@/lib/finance';

function Tile({
  label,
  value,
  sub,
  head,
}: {
  label: string;
  value: string;
  sub: string;
  head?: boolean;
}) {
  return (
    <div className={`ftile${head ? ' fhead' : ''}`}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{sub}</small>
    </div>
  );
}

/** Summary tiles: booked revenue is the headline, the other four sit 2 × 2. */
export function FinanceTiles({ summary: { tot, booked, bookedN } }: { summary: FinanceSummary }) {
  return (
    <div className="ftiles" id="ftiles">
      <Tile
        head
        label="Booked revenue"
        value={peso(booked)}
        sub={
          plural(bookedN, 'booking') +
          ' confirmed, delivered or completed' +
          (bookedN ? ` · ${peso(booked / bookedN)} average` : '')
        }
      />
      <Tile
        label="Completed"
        value={peso(tot.done)}
        sub={plural(tot.doneN, 'booking') + ' picked up'}
      />
      <Tile
        label="Pending"
        value={peso(tot.ahead)}
        sub={plural(tot.aheadN, 'booking') + ' confirmed or out now'}
      />
      <Tile
        label="Awaiting approval"
        value={peso(tot.pending)}
        sub={plural(tot.pendingN, 'request') + ' · not counted yet'}
      />
      <Tile
        label="Declined or cancelled"
        value={peso(tot.lost)}
        sub={plural(tot.lostN, 'booking') + ' · not counted'}
      />
    </div>
  );
}

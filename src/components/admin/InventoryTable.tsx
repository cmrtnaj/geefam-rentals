import type { RefObject } from 'react';
import { ITEM_NAMES, LOW_STOCK_SHARE } from '@/data/stock';
import { isOutOnDay } from '@/lib/bookingStatus';
import { TODAY } from '@/lib/dates';
import type { StockEdits } from '@/hooks/useStockEditor';
import type { Booking } from '@/types/booking';
import type { StockRow } from '@/types/stock';

interface InventoryTableProps {
  stock: StockRow[];
  bookings: Booking[];
  /** The date the "Available" column is for. */
  date: string;
  editing: boolean;
  edits: StockEdits;
  tableRef: RefObject<HTMLTableElement>;
  onEditStart: () => void;
  onEdit: (item: string, value: string) => void;
  onSave: () => void;
  onCancel: () => void;
}

/* Inventory for the chosen date (today by default): Total = what you own.
   Available = Total minus confirmed/delivered bookings out that day. It drops when a booking is
   approved and comes back when it is completed or cancelled (n8n updates the status in Supabase
   → the next load → this redraws). */
export function InventoryTable(props: InventoryTableProps) {
  const { stock, bookings, date, editing, edits, tableRef } = props;
  const outOn = bookings.filter((b) => isOutOnDay(b, date, TODAY));
  const row: (b: Booking) => Record<string, unknown> = (b) => b;

  return (
    <table id="inv" ref={tableRef}>
      <thead>
        <tr>
          <th>Product</th>
          <th>Total Stock</th>
          <th>{date === TODAY ? 'Available Today' : 'Available'}</th>
          <th>
            {editing ? (
              <>
                <button className="btn btn-primary sm" data-s="1" onClick={props.onSave}>
                  Save changes
                </button>{' '}
                <button className="btn btn-outline sm" data-c="1" onClick={props.onCancel}>
                  Cancel
                </button>
              </>
            ) : (
              <button className="btn btn-outline sm" data-ed="1" onClick={props.onEditStart}>
                Edit stock
              </button>
            )}
          </th>
        </tr>
      </thead>
      <tbody>
        {stock.map((s) => {
          const used = outOn.reduce((a, b) => a + (Number(row(b)[s.item]) || 0), 0);
          const available = s.total - used;
          const low = available <= s.total * LOW_STOCK_SHARE;
          return (
            <tr key={s.item} style={{ cursor: 'default' }}>
              <td>
                <strong>{ITEM_NAMES[s.item] || s.item}</strong>
              </td>
              <td>
                {editing ? (
                  <input
                    type="number"
                    min="0"
                    id={`t-${s.item}`}
                    data-e={s.item}
                    value={String(edits[s.item] ?? s.total)}
                    style={{ width: '90px' }}
                    onChange={(e) => props.onEdit(s.item, e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') props.onSave();
                      if (e.key === 'Escape') props.onCancel();
                    }}
                  />
                ) : (
                  <strong>{String(s.total)}</strong>
                )}
              </td>
              <td
                className={low ? 'warn' : ''}
              >{`${available}${available < 0 ? ' (overbooked)' : ''}`}</td>
              <td></td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

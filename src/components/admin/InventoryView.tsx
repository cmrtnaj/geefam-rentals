import { useLayoutEffect, useRef } from 'react';
import { BookedSummary } from '@/components/admin/BookedSummary';
import { InventoryTable } from '@/components/admin/InventoryTable';
import type { useStockEditor } from '@/hooks/useStockEditor';
import type { AdminData } from '@/types/admin';
import type { Booking } from '@/types/booking';

interface InventoryViewProps {
  hidden: boolean;
  data: AdminData;
  /** The date the "Available" column is for (today by default). */
  date: string;
  onDate: (date: string) => void;
  onToday: () => void;
  editor: ReturnType<typeof useStockEditor>;
  onOpen: (b: Booking) => void;
}

/** The Inventory section: stock for a chosen date, and the booked chairs & tables summary. */
export function InventoryView({
  hidden,
  data,
  date,
  onDate,
  onToday,
  editor,
  onOpen,
}: InventoryViewProps) {
  const dateInput = useRef<HTMLInputElement>(null);
  // Every redraw puts the chosen date back in the box (even if it was just cleared), as before
  useLayoutEffect(() => {
    if (dateInput.current && dateInput.current.value !== date) dateInput.current.value = date;
  });

  return (
    <section className="pg" id="pr" hidden={hidden}>
      <h3 className="t">Inventory</h3>
      <div className="row inv-bar">
        <label htmlFor="ad">Stock on</label>
        <input
          type="date"
          id="ad"
          ref={dateInput}
          // Inventory: pick which date the "Available" column is for
          onChange={(e) => {
            if (e.target.value) onDate(e.target.value);
          }}
        />
        <button className="btn btn-outline sm" id="adt" onClick={onToday}>
          Today
        </button>
      </div>
      <div className="tw">
        <InventoryTable
          stock={data.stock}
          bookings={data.bookings}
          date={date}
          editing={editor.editing}
          edits={editor.edits}
          tableRef={editor.table}
          onEditStart={editor.startEditing}
          onEdit={editor.edit}
          onSave={() => void editor.save()}
          onCancel={editor.cancel}
        />
      </div>
      <h3 className="t">Booked Chairs &amp; Tables</h3>
      <BookedSummary bookings={data.bookings} stock={data.stock} onOpen={onOpen} />
    </section>
  );
}

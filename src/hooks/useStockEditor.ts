import { useCallback, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ITEM_NAMES } from '@/data/stock';
import { AuthError } from '@/lib/api';
import { errorMessage } from '@/lib/text';
import type { StockRow } from '@/types/stock';

/** The stock boxes while editing: item → what's typed (or the saved total to start with). */
export type StockEdits = Record<string, string | number | undefined>;

interface StockEditorOptions {
  stock: StockRow[];
  call: (action: 'stock_set', extra: { item: string; total: number }) => Promise<unknown>;
  load: () => Promise<void>;
  setStockTotal: (item: string, total: number) => void;
}

/** "Edit stock" on the Inventory page: edit, Save changes (or Enter), Cancel (or Escape). */
export function useStockEditor({ stock, call, load, setStockTotal }: StockEditorOptions) {
  const [editing, setEditing] = useState(false);
  const [edits, setEdits] = useState<StockEdits>({});
  const table = useRef<HTMLTableElement>(null);

  const startEditing = useCallback(() => {
    const start: StockEdits = {};
    stock.forEach((x) => (start[x.item] = x.total));
    flushSync(() => {
      setEditing(true);
      setEdits(start);
    });
    const first = table.current?.querySelector<HTMLInputElement>('[data-e]');
    if (first) {
      first.focus();
      first.select();
    }
  }, [stock]);

  const cancel = useCallback(() => setEditing(false), []);

  const edit = useCallback(
    (item: string, value: string) => setEdits((prev) => ({ ...prev, [item]: value })),
    [],
  );

  const save = useCallback(async () => {
    const changed = stock.filter((x) => String(edits[x.item]) !== String(x.total));
    if (changed.some((x) => edits[x.item] === '' || Number(edits[x.item]) < 0)) {
      alert('Enter a valid quantity for every item.');
      return;
    }
    if (!changed.length) {
      setEditing(false);
      return;
    }
    const errors: string[] = [];
    const saved: [string, number][] = [];
    for (const x of changed) {
      const total = Number(edits[x.item]);
      try {
        await call('stock_set', { item: x.item, total });
        saved.push([x.item, total]);
      } catch (er) {
        if (er instanceof AuthError) return; // signed out; the login screen is showing
        errors.push((ITEM_NAMES[x.item] || x.item) + ': ' + errorMessage(er));
      }
    }
    // Redraw once (saved values shown right away; failed items stay in edit mode) before any
    // error message pops up
    flushSync(() => {
      saved.forEach(([item, total]) => setStockTotal(item, total));
      if (!errors.length) setEditing(false); // Edit button comes back
    });
    if (errors.length) alert(errors.join('\n'));
    load().catch(() => {}); // re-sync with Supabase in the background
  }, [stock, edits, call, load, setStockTotal]);

  return { editing, edits, table, startEditing, cancel, edit, save };
}

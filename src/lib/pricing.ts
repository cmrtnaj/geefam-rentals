import { CHAIR_PRICE, LIMITS, PACKAGES, TABLE_PRICES } from '@/data/packages';
import { STOCK_ITEMS } from '@/data/stock';
import { rentalDays } from '@/lib/dates';
import type { Package } from '@/types/package';
import type { Quantities, StockItem } from '@/types/stock';

/** Picked packages: package id → how many. Several can be picked; picking one again adds another. */
export type PickedPackages = Record<string, number>;

/** The three quantity boxes, as typed ('' = empty). */
export type QuantityText = Record<StockItem, string>;

export const EMPTY_QUANTITIES: QuantityText = { chairs: '', tables6: '', tables4: '' };

/** What the boxes ask for, as numbers (empty or not a number = 0). */
export const requestedQuantities = (q: QuantityText): Quantities => ({
  chairs: +q.chairs || 0,
  tables6: +q.tables6 || 0,
  tables4: +q.tables4 || 0,
});

export interface PickedEntry {
  p: Package;
  qty: number;
}

/** The picked packages in catalog order, with how many of each. */
export const pickedList = (picked: PickedPackages): PickedEntry[] =>
  PACKAGES.filter((p) => picked[p.id]).map((p) => ({ p, qty: picked[p.id] }));

/** What the picked packages already include (all 0 when no package). */
export const pickedTotals = (picked: PickedPackages): Quantities =>
  pickedList(picked).reduce(
    (t, x) => ({
      chairs: t.chairs + x.p.chairs * x.qty,
      tables6: t.tables6 + x.p.tables6 * x.qty,
      tables4: t.tables4 + x.p.tables4 * x.qty,
    }),
    { chairs: 0, tables6: 0, tables4: 0 },
  );

/** Anything asked for above what the packages include (charged per item). */
const extraQuantities = (requested: Quantities, base: Quantities): Quantities => ({
  chairs: Math.max(0, requested.chairs - base.chairs),
  tables6: Math.max(0, requested.tables6 - base.tables6),
  tables4: Math.max(0, requested.tables4 - base.tables4),
});

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** Picks one more of a package. */
export const pickOne = (id: string) => (draft: PickedPackages) => {
  draft[id] = (draft[id] || 0) + 1;
};

/** Removes one of a package (the X on its tag). */
export const unpickOne = (id: string) => (draft: PickedPackages) => {
  if (--draft[id] <= 0) delete draft[id];
};

/**
 * Change the picked packages, keeping any extra chairs/tables already typed on top of them.
 * Returns the new picks and the new box values (0 leaves a box empty; chairs are capped).
 */
export function changePackages(
  picked: PickedPackages,
  quantities: QuantityText,
  change: (draft: PickedPackages) => void,
): { picked: PickedPackages; quantities: QuantityText } {
  const before = pickedTotals(picked);
  const extra = extraQuantities(requestedQuantities(quantities), before);
  const next = { ...picked };
  change(next);
  const t = pickedTotals(next);
  const show = (v: number) => String(v || '');
  return {
    picked: next,
    quantities: {
      chairs: show(clamp(t.chairs + extra.chairs, 0, LIMITS.chairs)),
      tables6: show(t.tables6 + extra.tables6),
      tables4: show(t.tables4 + extra.tables4),
    },
  };
}

/** When leaving a box, don't let any box go below what the picked packages already include. */
export function enforcePackageMinimums(
  quantities: QuantityText,
  picked: PickedPackages,
): QuantityText {
  const t = pickedTotals(picked);
  const next = { ...quantities };
  for (const k of STOCK_ITEMS) {
    const min = t[k];
    if (min && (+next[k] || 0) < min) next[k] = String(min);
  }
  return next;
}

export interface PriceLine {
  label: string;
  amount: number;
}

export interface PriceSummary {
  packages: PickedEntry[];
  /** The price box shows only once a package or quantity is chosen. */
  visible: boolean;
  days: number;
  /** The order, one line per item (zeros skipped). */
  lines: PriceLine[];
  total: number;
}

/** Listed prices are per 24 hours; total = daily price × days. */
export function priceSummary(
  picked: PickedPackages,
  quantities: QuantityText,
  rentalDate: string,
  returnDate: string,
): PriceSummary {
  const r = requestedQuantities(quantities);
  const n = rentalDays(rentalDate, returnDate);
  const pkgs = pickedList(picked);
  const pkg = pkgs.length > 0;
  const extra = extraQuantities(r, pickedTotals(picked));
  const day =
    pkgs.reduce((sum, x) => sum + x.p.price * x.qty, 0) +
    extra.chairs * CHAIR_PRICE +
    extra.tables6 * TABLE_PRICES['6ft'] +
    extra.tables4 * TABLE_PRICES['4ft'];
  const plus = pkg ? 'Extra ' : ''; // added on top of a package → labelled "Extra"
  const lines: PriceLine[] = pkgs.map((x) => ({
    label: `${x.p.name} package${x.qty > 1 ? ` ×${x.qty}` : ''}`,
    amount: x.p.price * x.qty,
  }));
  if (extra.chairs)
    lines.push({
      label: `${plus}${extra.chairs} chair${extra.chairs > 1 ? 's' : ''}`,
      amount: extra.chairs * CHAIR_PRICE,
    });
  if (extra.tables6)
    lines.push({
      label: `${plus}${extra.tables6} 6-ft table${extra.tables6 > 1 ? 's' : ''}`,
      amount: extra.tables6 * TABLE_PRICES['6ft'],
    });
  if (extra.tables4)
    lines.push({
      label: `${plus}${extra.tables4} 4-ft table${extra.tables4 > 1 ? 's' : ''}`,
      amount: extra.tables4 * TABLE_PRICES['4ft'],
    });
  return {
    packages: pkgs,
    visible: pkg || Boolean(r.chairs || r.tables6 || r.tables4),
    days: n,
    lines,
    total: day * n,
  };
}

/** What's in a package, one item per line (zero items skipped). */
export function packageContents(p: Package): string[] {
  const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`;
  return [
    plural(p.chairs, 'monobloc chair'),
    p.tables6 && `${p.tables6} × 6-ft table${p.tables6 > 1 ? 's' : ''}`,
    p.tables4 && `${p.tables4} × 4-ft table${p.tables4 > 1 ? 's' : ''}`,
  ].filter((x): x is string => Boolean(x));
}

/** The `package` field of a booking: "basic x2, family", or "custom" without packages. */
export const packageField = (picked: PickedPackages): string =>
  pickedList(picked)
    .map((x) => x.p.id + (x.qty > 1 ? ' x' + x.qty : ''))
    .join(', ') || 'custom';

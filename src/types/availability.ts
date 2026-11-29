import type { StockItem } from './stock';

/** Some chairs/tables per item; a missing item counts as 0 reserved (or "no limit" for stock). */
export type ItemCounts = Partial<Record<StockItem, number>>;

/**
 * What the `geefam-availability` webhook returns: the stock GeeFam owns and, per day
 * ("YYYY-MM-DD"), how many items are already reserved.
 */
export interface Availability {
  stock: ItemCounts;
  usage: Record<string, ItemCounts | undefined>;
}

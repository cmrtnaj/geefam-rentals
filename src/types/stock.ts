/** The three kinds of items GeeFam rents out (`item` in the Supabase `stock` table). */
export type StockItem = 'chairs' | 'tables6' | 'tables4';

/** A number per item, e.g. the chairs and tables a customer asks for. */
export type Quantities = Record<StockItem, number>;

/**
 * One row of the Supabase `stock` table as the admin webhook sends it. `item` is kept as a
 * plain string: an item n8n sends that the site doesn't know is still listed by its raw name.
 */
export interface StockRow {
  item: string;
  /** How many GeeFam owns. */
  total: number;
}

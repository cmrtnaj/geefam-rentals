import type { StockItem } from '@/types/stock';

/** The items, in the order they are checked and listed. */
export const STOCK_ITEMS: readonly StockItem[] = ['chairs', 'tables6', 'tables4'];

/** How the admin page names each item. */
export const ITEM_NAMES: Record<string, string | undefined> = {
  chairs: 'Chairs',
  tables6: '6-ft Tables',
  tables4: '4-ft Tables',
};

/** Inventory "Available" is highlighted when it drops to 20% of the total or less. */
export const LOW_STOCK_SHARE = 0.2;

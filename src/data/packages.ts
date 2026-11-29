import type { Package } from '@/types/package';

// KEEP IN SYNC with CHAIR_PRICE, TABLE_PRICES and PACKAGES in the "Check booking" Code node
// of the geefam-booking workflow in n8n, and with the prices in the chat's "Build prompt" node:
// n8n works out the real price itself and doesn't trust the website's numbers.

/** Price per chair per day, in pesos. */
export const CHAIR_PRICE = 12;

/** Price per table per day, in pesos. */
export const TABLE_PRICES = { '6ft': 150, '4ft': 120 } as const;

/** The most chairs one booking can have. */
export const LIMITS = { chairs: 1000 } as const;

// To write your own description for a package, type it in description: '...'
// (you can use <br> for a new line). Leave '' to auto-build it from the numbers.
// To use your own photo for a package, put the file in the public/ folder and set
// image to its filename, e.g. image: 'basic.jpg'. Leave '' for the drawing.
// prettier-ignore
export const PACKAGES: readonly Package[] = [
  { id: 'basic',      name: 'Basic',      pax: 15, chairs: 15, tables6: 1, tables4: 1, price: 420,  tone: 'sage', rows: 1, image: 'basic.jpg',      description: '' },
  { id: 'barkada',    name: 'Barkada',    pax: 20, chairs: 20, tables6: 2, tables4: 0, price: 499,  tone: 'gold', rows: 2, image: 'barkada.jpg',    description: '' },
  { id: 'family',     name: 'Family',     pax: 30, chairs: 30, tables6: 2, tables4: 2, price: 830,  tone: 'sage', rows: 2, image: 'family.jpg',     description: '' },
  { id: 'parteparty', name: 'Parteparty', pax: 50, chairs: 50, tables6: 4, tables4: 4, price: 1599, tone: 'gold', rows: 2, image: 'parteparty.jpg', description: '' },
];

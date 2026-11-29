/** A ready-made set of chairs and tables, priced per day (see `src/data/packages.ts`). */
export interface Package {
  id: string;
  name: string;
  /** Guests it seats, shown as the "15 pax" tag. */
  pax: number;
  chairs: number;
  tables6: number;
  tables4: number;
  /** Price per day, in pesos. */
  price: number;
  /** Card background: `sage` or `gold` (a CSS class). */
  tone: string;
  /** Rows of tables in the drawing: 1 or 2. */
  rows: number;
  /** Optional photo file in `public/`; '' shows the drawing. */
  image: string;
  /** Optional card text ('<br>' starts a new line); '' lists the contents instead. */
  description: string;
}

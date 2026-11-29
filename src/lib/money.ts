// Two peso formats that deliberately differ: the public site shows amounts as they are,
// the admin Finances page rounds to whole pesos. Keep them separate.

/** Public site: "₱1,599" (amounts shown as they are, no rounding). */
export const formatPeso = (n: number): string => '₱' + n.toLocaleString('en-PH');

/** Admin finances: rounded to whole pesos, "₱12,500". */
export const formatPesoRounded = (n: number): string => '₱' + Math.round(n).toLocaleString('en-PH');

/** "1 booking", "2 bookings" (admin wording: 0 is plural). */
export const plural = (n: number, word: string): string => `${n} ${word}${n === 1 ? '' : 's'}`;

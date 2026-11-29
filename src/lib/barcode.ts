/**
 * The decorative barcode on the booking receipt (it can't be scanned). Returns the widths of
 * bar, gap, bar, gap... made from the reference, so every booking gets its own pattern.
 * KEEP IN SYNC with barcodeWidths() in n8n/check-booking.js: the receipt email draws the same one.
 */
export function barcodeWidths(reference: string): number[] {
  const widths = [1, 1, 1, 1]; // start: thin bar, gap, thin bar, gap
  [...reference].forEach((ch, i) => {
    const c = (ch.charCodeAt(0) * 31 + i * 17) & 255;
    widths.push(1 + (c & 3), 1 + ((c >> 2) & 1), 1 + ((c >> 3) & 3), 1 + ((c >> 5) & 1));
  });
  widths.push(1, 1, 1); // end: thin bar, gap, thin bar
  return widths;
}

import { barcodeWidths } from '@/lib/barcode';

const UNIT = 2; // px per width step
const HEIGHT = 46;

/** The receipt's decorative barcode, made from the booking reference (hidden from screen readers). */
export function Barcode({ value }: { value: string }) {
  const widths = barcodeWidths(value);
  const starts = widths.map((_, i) => widths.slice(0, i).reduce((sum, w) => sum + w, 0));
  const width = widths.reduce((sum, w) => sum + w, 0) * UNIT;
  return (
    <svg
      className="receipt-barcode"
      viewBox={`0 0 ${width} ${HEIGHT}`}
      width={width}
      height={HEIGHT}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {widths.map((w, i) =>
        i % 2 === 0 ? <rect key={i} x={starts[i] * UNIT} width={w * UNIT} height={HEIGHT} /> : null,
      )}
    </svg>
  );
}

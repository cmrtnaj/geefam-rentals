import { formatPeso } from '@/lib/money';
import { priceSummary } from '@/lib/pricing';
import { useBooking } from '@/state/useBooking';

/** Estimated total: one line per item ordered, then the number of days and the total. */
export function PriceBox() {
  const { state } = useBooking();
  const price = priceSummary(state.picked, state.quantities, state.rentalDate, state.returnDate);
  return (
    <div className="price-box" id="priceBox" hidden={!price.visible}>
      <div>
        <strong>Estimated total</strong>
        <div id="priceNote" className="price-note">
          <ul className="price-list">
            {price.lines.map((line) => (
              <li key={line.label}>
                <span>{line.label}</span>
                <span>{formatPeso(line.amount)}</span>
              </li>
            ))}
          </ul>
          {price.days > 1 && <span className="price-days">{`Rental for ${price.days} days`}</span>}
        </div>
      </div>
      <div className="price-total" id="priceTotal">
        {formatPeso(price.total)}
      </div>
    </div>
  );
}

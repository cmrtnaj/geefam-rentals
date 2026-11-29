import { useEffect, useRef } from 'react';
import { useBooking } from '@/state/useBooking';
import type { StockItem } from '@/types/stock';

interface QuantityFieldProps {
  item: StockItem;
  label: string;
  max: number;
}

/** A chairs/tables box. Typing updates the price; leaving the box applies the package minimums. */
export function QuantityField({ item, label, max }: QuantityFieldProps) {
  const { state, dispatch } = useBooking();
  const input = useRef<HTMLInputElement>(null);

  // The browser's own "change" event (leaving the box, or using its arrows), not every keystroke
  useEffect(() => {
    const el = input.current;
    if (!el) return;
    const commit = () => dispatch({ type: 'commitQuantities' });
    el.addEventListener('change', commit);
    return () => el.removeEventListener('change', commit);
  }, [dispatch]);

  return (
    <div className="field">
      <label htmlFor={item}>{label}</label>
      <div className="quantity-row">
        <input
          ref={input}
          id={item}
          name={item}
          type="number"
          min="0"
          max={max}
          placeholder="0"
          value={state.quantities[item]}
          onChange={(e) => dispatch({ type: 'editQuantity', item, value: e.target.value })}
        />
      </div>
    </div>
  );
}

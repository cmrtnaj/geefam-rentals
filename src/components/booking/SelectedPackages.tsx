import { X } from 'lucide-react';
import { pickedList } from '@/lib/pricing';
import { useBooking } from '@/state/useBooking';

/** "Selected packages" box above the chairs/tables: the X removes one, "Remove all" starts over. */
export function SelectedPackages() {
  const { state, dispatch } = useBooking();
  const picked = pickedList(state.picked);
  // When nothing is picked the box is hidden but keeps its last content, as before
  const shown = pickedList(state.shownPicked);
  return (
    <div className="pkg-chosen" id="pkgChosen" hidden={picked.length === 0}>
      {shown.length > 0 && (
        <>
          <span>
            {`Selected package${shown.length > 1 || shown[0].qty > 1 ? 's' : ''}: `}
            {shown.map((x) => (
              <span key={x.p.id} className="pkg-tag">
                <strong>{`${x.p.name}${x.qty > 1 ? ` ×${x.qty}` : ''}`}</strong>
                <button
                  type="button"
                  data-unpick={x.p.id}
                  aria-label={`Remove one ${x.p.name}`}
                  onClick={() => dispatch({ type: 'unpickPackage', id: x.p.id })}
                >
                  <X size={12} strokeWidth={2.5} aria-hidden="true" />
                </button>
              </span>
            ))}
          </span>
          <button type="button" id="pkgClear" onClick={() => dispatch({ type: 'clearPackages' })}>
            Remove all
          </button>
        </>
      )}
    </div>
  );
}

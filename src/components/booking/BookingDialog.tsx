import { BookingSummary } from '@/components/booking/BookingSummary';
import { Modal } from '@/components/layout/Modal';
import { BOOKING_MESSAGES } from '@/data/content';
import { reloadFresh } from '@/lib/booking';
import { useBooking } from '@/state/useBooking';

/** The public site's pop-up: the stock warning, or the result of sending a booking. */
export function BookingDialog() {
  const { state, dispatch } = useBooking();
  const { dialog } = state;
  const close = () => dispatch({ type: 'closeDialog' });

  let actions = null;
  if (dialog?.kind === 'stock-warning')
    actions = (
      <>
        <button type="button" className="btn btn-primary" onClick={close}>
          Proceed
        </button>
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => dispatch({ type: 'changeRequest' })}
        >
          Change my request
        </button>
      </>
    );
  else if (dialog?.kind === 'result')
    actions = (
      <button
        type="button"
        className="btn btn-primary"
        onClick={() => {
          close();
          reloadFresh();
        }}
      >
        Done
      </button>
    );

  return (
    <Modal
      id="modal"
      bodyId="modalBody"
      actionsId="modalActions"
      open={state.dialogOpen}
      dialog
      cardClassName={dialog?.kind === 'result' ? 'receipt' : undefined}
      actions={actions}
    >
      {dialog?.kind === 'stock-warning' && (
        <>
          <h3>{BOOKING_MESSAGES.stockWarningTitle}</h3>
          <p>{BOOKING_MESSAGES.stockWarning}</p>
        </>
      )}
      {dialog?.kind === 'result' && <BookingSummary result={dialog.result} />}
    </Modal>
  );
}

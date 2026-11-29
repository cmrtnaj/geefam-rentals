import type { CSSProperties, ReactNode } from 'react';

interface ModalProps {
  /** IDs of the overlay, the message area and the button row. */
  id: string;
  bodyId: string;
  actionsId: string;
  open: boolean;
  /** Adds role="dialog" aria-modal="true" to the card (the public site's pop-up). */
  dialog?: boolean;
  cardStyle?: CSSProperties;
  /** Extra class on the card, e.g. `receipt` for the booking receipt. */
  cardClassName?: string;
  /** The buttons. */
  actions: ReactNode;
  /** The message. */
  children: ReactNode;
}

/** The pop-up: a dark overlay with a white card (message on top, buttons underneath). */
export function Modal({
  id,
  bodyId,
  actionsId,
  open,
  dialog,
  cardStyle,
  cardClassName,
  actions,
  children,
}: ModalProps) {
  return (
    <div className="modal" id={id} hidden={!open}>
      <div
        className={cardClassName ? `modal-card ${cardClassName}` : 'modal-card'}
        role={dialog ? 'dialog' : undefined}
        aria-modal={dialog ? true : undefined}
        style={cardStyle}
      >
        <div id={bodyId}>{children}</div>
        <div className="modal-actions" id={actionsId}>
          {actions}
        </div>
      </div>
    </div>
  );
}

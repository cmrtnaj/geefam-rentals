import { InlineText } from '@/components/chat/InlineText';
import type { PriceCardData } from '@/types/chat';

/** A package or price line in a reply: name on the left, price on the right, contents below. */
export function PriceCard({ card }: { card: PriceCardData }) {
  return (
    <li className="gf-chat-card">
      <div className="gf-chat-card-top">
        <strong>
          <InlineText nodes={card.name} />
        </strong>
        {card.price !== null && <span className="gf-chat-card-price">{card.price}</span>}
      </div>
      {card.details && (
        <div className="gf-chat-card-sub">
          <InlineText nodes={card.details} />
        </div>
      )}
    </li>
  );
}

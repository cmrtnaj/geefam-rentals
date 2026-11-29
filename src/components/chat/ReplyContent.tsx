import { Fragment } from 'react';
import { InlineText } from '@/components/chat/InlineText';
import { PriceCard } from '@/components/chat/PriceCard';
import type { ReplyBlock } from '@/types/chat';

/** A formatted AI reply: paragraphs, headings, lists and price cards, in order. */
export function ReplyContent({ blocks }: { blocks: ReplyBlock[] }) {
  return blocks.map((block, i) => {
    switch (block.type) {
      case 'paragraph':
        return (
          <p key={i}>
            {block.lines.map((line, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                <InlineText nodes={line} />
              </Fragment>
            ))}
          </p>
        );
      case 'heading':
        return (
          <p key={i} className="gf-chat-h">
            <InlineText nodes={block.content} />
          </p>
        );
      case 'list': {
        const items = block.items.map((item, j) => (
          <li key={j}>
            <InlineText nodes={item} />
          </li>
        ));
        return block.ordered ? <ol key={i}>{items}</ol> : <ul key={i}>{items}</ul>;
      }
      case 'cards':
        return (
          <ul key={i} className="gf-chat-cards">
            {block.cards.map((card, j) => (
              <PriceCard key={j} card={card} />
            ))}
          </ul>
        );
    }
  });
}

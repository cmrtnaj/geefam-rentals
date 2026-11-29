import { QUICK_REPLIES } from '@/data/chat';

/** The quick-reply buttons under the greeting; clicking one sends it as a message. */
export function QuickReplies({ onPick }: { onPick: (label: string) => void }) {
  return (
    <div className="gf-chat-chips">
      {QUICK_REPLIES.map((label) => (
        <button key={label} className="gf-chat-chip" type="button" onClick={() => onPick(label)}>
          {label}
        </button>
      ))}
    </div>
  );
}

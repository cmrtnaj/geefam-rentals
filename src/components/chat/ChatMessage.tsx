import { ReplyContent } from '@/components/chat/ReplyContent';
import { formatReply } from '@/lib/chatFormat';
import type { ChatItem } from '@/types/chat';

type Bubble = Extract<ChatItem, { kind: 'bubble' }>;

/** One chat bubble. AI replies show their formatting; everything else is plain text. */
export function ChatMessage({ message: m }: { message: Bubble }) {
  const className =
    `gf-chat-msg gf-chat-${m.role}` +
    (m.rich ? ' gf-chat-rich' : '') +
    (m.typing ? ' gf-chat-typing' : '');
  return (
    <div className={className}>
      {m.rich ? <ReplyContent blocks={formatReply(m.text)} /> : m.text}
    </div>
  );
}

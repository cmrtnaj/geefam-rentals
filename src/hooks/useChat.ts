import { useCallback, useReducer, useRef, useState } from 'react';
import { BOOKING_WORDS, CHAT_TEXT, HISTORY_SENT, MAX_LENGTH } from '@/data/chat';
import { PACKAGES } from '@/data/packages';
import { askChat } from '@/lib/api';
import { formatReply, packagesMentioned, replyText } from '@/lib/chatFormat';
import type { ChatItem, ChatMessage, ChatRole } from '@/types/chat';
import type { Package } from '@/types/package';

interface ChatState {
  items: ChatItem[];
  open: boolean;
  /** Waiting for a reply (typing and sending are locked). */
  busy: boolean;
  /** Has the panel been opened once (greeting shown)? */
  started: boolean;
}

type ChatAction =
  | { type: 'open'; ids: number[] }
  | { type: 'close' }
  | { type: 'sent'; text: string; ids: number[] }
  | { type: 'answered'; typingId: number; reply: string; fromButton: boolean; ids: number[] }
  | { type: 'packagePicked'; pickerId: number; name: string; ids: number[] }
  | { type: 'linkFollowed'; linkId: number; ids: number[] };

type Bubble = Extract<ChatItem, { kind: 'bubble' }>;

const bubble = (id: number, role: ChatRole, text: string, rich = false): Bubble => ({
  kind: 'bubble',
  id,
  role,
  text,
  rich,
});

/** The text a bubble shows (formatted replies without their Markdown). */
const shownText = (item: Bubble) => (item.rich ? replyText(formatReply(item.text)) : item.text);

/** "Can I help you with anything else?" — skipped if it's already the last message. */
function withFollowUp(items: ChatItem[], id: number): ChatItem[] {
  const last = items.filter((i) => i.kind === 'bubble').at(-1);
  if (last && shownText(last) === CHAT_TEXT.followUp) return items;
  return [...items, bubble(id, 'assistant', CHAT_TEXT.followUp)];
}

function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case 'open':
      if (state.started) return { ...state, open: true };
      // The greeting plus the three quick-reply buttons (shown once, on first open)
      return {
        ...state,
        open: true,
        started: true,
        items: [
          ...state.items,
          bubble(action.ids[0], 'assistant', CHAT_TEXT.greeting),
          { kind: 'chips', id: action.ids[1] },
        ],
      };

    case 'close':
      return { ...state, open: false };

    case 'sent':
      return {
        ...state,
        busy: true,
        items: [
          // The quick-reply buttons are only for the start of the chat
          ...state.items.filter((i) => i.kind !== 'chips'),
          bubble(action.ids[0], 'user', action.text),
          { ...bubble(action.ids[1], 'assistant', CHAT_TEXT.typing), typing: true },
        ],
      };

    case 'answered': {
      const [a, b, c] = action.ids;
      let items = state.items.filter((i) => i.id !== action.typingId);
      if (!action.reply) {
        // Show the apology, but keep it (and the question that failed) out of the history,
        // so the next request to n8n is a clean question-and-answer conversation
        items = [...items, bubble(a, 'assistant', CHAT_TEXT.error)];
      } else {
        items = [...items, bubble(a, 'assistant', action.reply, true)];
        // Packages mentioned → offer to book one; otherwise a booking link if booking came up.
        // (The picker question is only shown, not stored in the history.)
        const mentioned = packagesMentioned(action.reply, PACKAGES);
        if (mentioned.length) {
          // asks its own question; the follow-up comes after a pick
          const question = mentioned.length > 1 ? CHAT_TEXT.pickMany : CHAT_TEXT.pickOne;
          items = [
            ...items,
            bubble(b, 'assistant', question),
            { kind: 'picker', id: c, packages: mentioned },
          ];
        } else if (BOOKING_WORDS.test(action.reply)) {
          // With a booking link, the follow-up waits until the link is clicked
          items = [...items, { kind: 'link', id: b }];
        } else if (action.fromButton) {
          items = withFollowUp(items, b);
        }
      }
      return { ...state, busy: false, items };
    }

    case 'packagePicked': {
      // one pick per question, so it can't be added twice by accident
      const items = [
        ...state.items.filter((i) => i.id !== action.pickerId),
        bubble(action.ids[0], 'assistant', CHAT_TEXT.picked(action.name)),
      ];
      return { ...state, open: false, items: withFollowUp(items, action.ids[1]) };
    }

    case 'linkFollowed': {
      // When the chat is opened again, the button has turned into a message, then the follow-up
      const items = state.items.map((i) =>
        i.id === action.linkId ? bubble(action.ids[0], 'assistant', CHAT_TEXT.bookingLinkDone) : i,
      );
      return { ...state, open: false, items: withFollowUp(items, action.ids[1]) };
    }
  }
}

const INITIAL: ChatState = { items: [], open: false, busy: false, started: false };

/** The next `n` message ids (made in event handlers, so the reducer stays pure). */
const takeIds = (counter: { current: number }, n: number) =>
  Array.from({ length: n }, () => ++counter.current);

/**
 * The chat conversation. The history sent to n8n is kept in memory only (it's gone when the
 * page reloads); the greeting, picker questions and error messages are only shown, never sent.
 */
export function useChat(choosePackage: (id: string) => void) {
  const [state, dispatch] = useReducer(chatReducer, INITIAL);
  const [input, setInput] = useState('');
  const history = useRef<ChatMessage[]>([]);
  const busy = useRef(false); // checked synchronously, so a double click can't send twice
  const lastId = useRef(0);

  const openPanel = useCallback(() => dispatch({ type: 'open', ids: takeIds(lastId, 2) }), []);
  const closePanel = useCallback(() => dispatch({ type: 'close' }), []);

  /** fromButton = true when a quick-reply button sent the message (not typed). */
  const send = useCallback(async (raw: string, fromButton = false) => {
    const text = String(raw || '')
      .trim()
      .slice(0, MAX_LENGTH);
    if (!text || busy.current) return;
    busy.current = true;
    history.current.push({ role: 'user', content: text });
    const [userId, typingId] = takeIds(lastId, 2);
    dispatch({ type: 'sent', text, ids: [userId, typingId] });
    setInput('');
    const reply = await askChat(history.current.slice(-HISTORY_SENT));
    if (reply) history.current.push({ role: 'assistant', content: reply });
    else history.current.pop();
    dispatch({ type: 'answered', typingId, reply, fromButton, ids: takeIds(lastId, 3) });
    busy.current = false;
  }, []);

  // Choosing a package fills the booking form exactly like its "Choose +" button
  const pickPackage = useCallback(
    (pickerId: number, pkg: Package) => {
      choosePackage(pkg.id);
      dispatch({ type: 'packagePicked', pickerId, name: pkg.name, ids: takeIds(lastId, 2) });
    },
    [choosePackage],
  );

  const followLink = useCallback(
    (linkId: number) => dispatch({ type: 'linkFollowed', linkId, ids: takeIds(lastId, 2) }),
    [],
  );

  return {
    items: state.items,
    isOpen: state.open,
    busy: state.busy,
    input,
    setInput,
    openPanel,
    closePanel,
    send,
    pickPackage,
    followLink,
  };
}

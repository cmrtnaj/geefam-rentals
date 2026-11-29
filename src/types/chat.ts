import type { Package } from './package';

export type ChatRole = 'user' | 'assistant';

/** One message of the conversation sent to the `geefam-chat` webhook. */
export interface ChatMessage {
  role: ChatRole;
  content: string;
}

/** Request body for `geefam-chat`: the most recent messages. */
export interface ChatRequest {
  messages: ChatMessage[];
}

/** Something shown in the chat panel's message list, in order. */
export type ChatItem =
  | {
      kind: 'bubble';
      id: number;
      role: ChatRole;
      text: string;
      /** AI replies: Markdown formatting is shown (bold, lists, price cards…). */
      rich?: boolean;
      /** The "typing…" placeholder while waiting for a reply. */
      typing?: boolean;
    }
  | { kind: 'chips'; id: number }
  | { kind: 'picker'; id: number; packages: Package[] }
  | { kind: 'link'; id: number };

/** A piece of formatted reply text: plain text, bold text, or a safe link. */
export type InlineNode =
  | { type: 'text'; text: string }
  | { type: 'strong'; children: InlineNode[] }
  | { type: 'link'; label: string; href: string; newTab: boolean };

/** A price card: name on the left, price on the right, contents underneath. */
export interface PriceCardData {
  name: InlineNode[];
  /** null when the line has no price (only possible for table rows). */
  price: string | null;
  /** null when there are no contents to show. */
  details: InlineNode[] | null;
}

/** A block of a formatted AI reply, in the order it appears. */
export type ReplyBlock =
  | { type: 'paragraph'; lines: InlineNode[][] }
  | { type: 'heading'; content: InlineNode[] }
  | { type: 'list'; ordered: boolean; items: InlineNode[][] }
  | { type: 'cards'; cards: PriceCardData[] };

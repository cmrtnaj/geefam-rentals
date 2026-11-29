/* ---------- Formatting AI replies ----------
   The AI writes in "Markdown": **bold**, lines starting with "- " or "1. " for lists,
   "# " for headings, and a blank line between paragraphs. This turns a reply into blocks
   that ChatMessage renders as real bold text, lists and price cards. Everything ends up as
   React text, so anything else in the reply (including HTML) still shows as plain text. */
import type { Package } from '@/types/package';
import type { InlineNode, PriceCardData, ReplyBlock } from '@/types/chat';

// Adds a clickable link. Only web, phone and email links are allowed: anything else
// (e.g. "javascript:") is shown as plain text, so a bad reply can't run code.
function link(label: string, url: string): InlineNode {
  let safe = '';
  try {
    const u = new URL(url);
    if (['https:', 'http:', 'tel:', 'mailto:'].includes(u.protocol)) safe = u.href;
  } catch {
    /* not a real address */
  }
  if (!safe) return { type: 'text', text: label };
  // web pages open in a new tab
  return { type: 'link', label, href: safe, newTab: /^https?:/.test(safe) };
}

// One line of text. Turns these into formatting:
//   **bold**                    → bold text
//   [GeeFam Rentals](https://…) → the words "GeeFam Rentals" as a link (the address is hidden)
//   https://…                   → a link showing a shorter address
//   0923 873 3315               → a phone link (tapping it calls on a phone)
const INLINE =
  /\*\*(.+?)\*\*|\[([^\]]+)\]\s*\(([^)\s]+)\)|(https?:\/\/[^\s<>()]*[^\s<>().,!?])|((?:\+63\s?|\b0)9\d{2}[\s-]?\d{3}[\s-]?\d{4}\b)/g;

export function parseInline(line: string): InlineNode[] {
  const nodes: InlineNode[] = [];
  const re = new RegExp(INLINE.source, 'g'); // a fresh copy, because bold text calls this again
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    if (m.index > last) nodes.push({ type: 'text', text: line.slice(last, m.index) });
    last = re.lastIndex;
    if (m[1] != null)
      nodes.push({ type: 'strong', children: parseInline(m[1]) }); // bold (may contain a link)
    else if (m[2] != null) nodes.push(link(m[2], m[3]));
    else if (m[4]) nodes.push(link(m[4].replace(/^https?:\/\/(www\.)?/, ''), m[4]));
    else nodes.push(link(m[5], 'tel:' + m[5].replace(/[^\d+]/g, '')));
  }
  if (last < line.length) nodes.push({ type: 'text', text: line.slice(last) });
  return nodes;
}

/* ---------- Price cards ----------
   A package or price line is shown as a small card: name on the left, price on the right,
   contents underneath. The AI doesn't always use the same format, so all of these become
   the same card:
     - **Basic (15 pax)** – 15 chairs, 1 × 6-ft table – ₱420/day
     - Basic (15 pax): ₱420/day
     | Basic | 15 pax | 15 | 1 | 1 | ₱420 |   (a table) */
function card(name: string, details: string, price: string): PriceCardData {
  return {
    name: parseInline(name.replace(/\*\*/g, '')),
    price: price ? price.replace(/\*\*/g, '') : null,
    details: details ? parseInline(details.replace(/\*\*/g, '')) : null,
  };
}

// Splits a list line into name / details / price. Returns null if it isn't a price line.
function asCard(item: string): { name: string; details: string; price: string } | null {
  const m =
    item.match(/^\*\*(.+?)\*\*\s*[:–—-]?\s*(.*)$/) || // **Name** – rest
    item.match(/^([^:–—₱*]{2,40}?)\s*(?::|\s[–—]\s)\s*(.*)$/); // Name: rest  /  Name – rest
  if (!m || !/₱/.test(m[2])) return null;
  const parts = m[2]
    .split(/\s+[–—|]\s+|\s+-\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  let at = -1;
  parts.forEach((p, i) => {
    if (/₱/.test(p)) at = i; // the last part with a ₱ is the price
  });
  const price = parts.splice(at, 1)[0];
  if (price.length > 24) return null; // a long sentence, not a price
  return { name: m[1], details: parts.join(' · '), price };
}

// A Markdown table → one card per row
function tableBlocks(lines: string[]): ReplyBlock[] {
  const rows = lines
    .filter((l) => !/^\|?[\s:|-]+\|?$/.test(l)) // skip the |---|---| line
    .map((l) =>
      l
        .replace(/^\||\|$/g, '')
        .split('|')
        .map((c) => c.trim().replace(/\*\*/g, '')),
    );
  if (rows.length < 2)
    return rows.map((r) => ({ type: 'paragraph', lines: [parseInline(r.join(' '))] }));
  const head = rows[0];
  const cards: PriceCardData[] = rows.slice(1).map((r) => {
    let at = -1;
    r.forEach((c, i) => {
      if (i > 0 && /₱/.test(c)) at = i;
    });
    const details = r
      .map((c, i) =>
        i === 0 || i === at || !c || c === '0' || c === '-'
          ? ''
          : /^\d+$/.test(c) && head[i]
            ? head[i] + ': ' + c // "Chairs: 15" instead of a bare "15"
            : c,
      )
      .filter(Boolean)
      .join(' · ');
    return card(r[0], details, at > 0 ? r[at] : '');
  });
  return [{ type: 'cards', cards }];
}

type Paragraph = Extract<ReplyBlock, { type: 'paragraph' }>;
type ListLike = Extract<ReplyBlock, { type: 'list' | 'cards' }>;

/** Turns a reply into blocks, in the order they appear. */
export function formatReply(text: string): ReplyBlock[] {
  const blocks: ReplyBlock[] = [];
  let para: Paragraph | null = null; // the paragraph being filled
  let list: ListLike | null = null; // the bullet/number list (or cards) being filled
  let table: string[] = []; // table lines waiting to be drawn

  for (const raw of String(text).replace(/\r/g, '').split('\n')) {
    const line = raw.trim();
    if (/^\|.*\|$/.test(line)) {
      table.push(line); // a table row: collect until the table ends
      continue;
    }
    if (table.length) {
      para = null;
      list = null;
      blocks.push(...tableBlocks(table));
      table = [];
    }
    if (!line) {
      para = null; // blank line: start a new block
      list = null;
      continue;
    }

    const bullet = line.match(/^[-*•]\s+(.*)$/); // "- item"
    const number = line.match(/^\d+[.)]\s+(.*)$/); // "1. item"
    const heading = line.match(/^#{1,6}\s+(.*)$/); // "## Heading"
    const cardLine = bullet && asCard(bullet[1]); // "- Basic (15 pax) – … – ₱420/day"
    const item = bullet ?? number;

    if (cardLine) {
      if (list?.type !== 'cards') {
        list = { type: 'cards', cards: [] };
        blocks.push(list);
        para = null;
      }
      list.cards.push(card(cardLine.name, cardLine.details, cardLine.price));
    } else if (item) {
      const ordered = !bullet;
      if (list?.type !== 'list' || list.ordered !== ordered) {
        list = { type: 'list', ordered, items: [] };
        blocks.push(list);
        para = null;
      }
      list.items.push(parseInline(item[1]));
    } else if (heading) {
      para = null;
      list = null;
      blocks.push({ type: 'heading', content: parseInline(heading[1].replace(/\*\*/g, '')) });
    } else {
      list = null;
      if (para)
        para.lines.push(parseInline(line)); // a single line break inside a paragraph
      else {
        para = { type: 'paragraph', lines: [parseInline(line)] };
        blocks.push(para);
      }
    }
  }
  if (table.length) blocks.push(...tableBlocks(table)); // a table at the very end of the reply
  return blocks;
}

const inlineText = (nodes: InlineNode[]): string =>
  nodes
    .map((n) =>
      n.type === 'text' ? n.text : n.type === 'strong' ? inlineText(n.children) : n.label,
    )
    .join('');

/** The text a formatted reply shows (what the browser calls its textContent). */
export const replyText = (blocks: ReplyBlock[]): string =>
  blocks
    .map((b) => {
      if (b.type === 'paragraph') return b.lines.map(inlineText).join('');
      if (b.type === 'heading') return inlineText(b.content);
      if (b.type === 'list') return b.items.map(inlineText).join('');
      return b.cards
        .map((c) => inlineText(c.name) + (c.price ?? '') + (c.details ? inlineText(c.details) : ''))
        .join('');
    })
    .join('');

/** Which packages a reply talks about (by their name, e.g. "Barkada"). */
export const packagesMentioned = (reply: string, packages: readonly Package[]): Package[] =>
  packages.filter((p) =>
    new RegExp('\\b' + p.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(reply),
  );

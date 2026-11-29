import type { InlineNode } from '@/types/chat';

/** Formatted reply text: plain text, **bold** and safe links (web pages open in a new tab). */
export function InlineText({ nodes }: { nodes: InlineNode[] }) {
  return nodes.map((node, i) => {
    if (node.type === 'text') return node.text;
    if (node.type === 'strong')
      return (
        <strong key={i}>
          <InlineText nodes={node.children} />
        </strong>
      );
    return (
      <a
        key={i}
        className="gf-chat-a"
        href={node.href}
        target={node.newTab ? '_blank' : undefined}
        rel={node.newTab ? 'noopener noreferrer' : undefined}
      >
        {node.label}
      </a>
    );
  });
}

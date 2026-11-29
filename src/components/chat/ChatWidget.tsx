// GeeFam Rentals — customer chat widget (public site only)
// A round chat button in the bottom-right corner. Questions go to the n8n "geefam-chat"
// workflow, which asks the AI and sends back {"reply": "..."}. No AI keys live in the site:
// the browser only ever talks to n8n.
import { X } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { ChatMessage } from '@/components/chat/ChatMessage';
import { PackagePicker } from '@/components/chat/PackagePicker';
import { QuickReplies } from '@/components/chat/QuickReplies';
import { CHAT_TEXT, MAX_LENGTH } from '@/data/chat';
import { useChat } from '@/hooks/useChat';
import { useBooking } from '@/state/useBooking';

export function ChatWidget() {
  const { choosePackage } = useBooking();
  const chat = useChat(choosePackage);
  const { isOpen, busy, items, closePanel } = chat;
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  // Put keyboard focus back on the round button after closing (not when following a link)
  const returnFocus = useRef(true);
  const previous = useRef({ isOpen, busy });

  const close = useCallback(
    (focusButton: boolean) => {
      returnFocus.current = focusButton;
      closePanel();
    },
    [closePanel],
  );

  // Auto-scroll to the newest message (when messages change or the panel opens)
  useLayoutEffect(() => {
    const list = listRef.current;
    if (isOpen && list) list.scrollTop = list.scrollHeight;
  }, [isOpen, items]);

  // Focus the input when the panel opens or a reply arrives; the round button after closing
  useLayoutEffect(() => {
    const was = previous.current;
    if (isOpen && !was.isOpen && !busy) inputRef.current?.focus();
    if (!isOpen && was.isOpen && returnFocus.current) toggleRef.current?.focus();
    if (!busy && was.busy) inputRef.current?.focus();
    previous.current = { isOpen, busy };
  }, [isOpen, busy]);

  // Escape closes the panel
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close(true);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, close]);

  return (
    <div className="gf-chat">
      <div
        className="gf-chat-panel"
        id="gfChatPanel"
        hidden={!isOpen}
        role="dialog"
        aria-label={CHAT_TEXT.title}
      >
        <div className="gf-chat-head">
          <strong>{CHAT_TEXT.title}</strong>
          <button
            className="gf-chat-close"
            type="button"
            aria-label={CHAT_TEXT.closeLabel}
            onClick={() => close(true)}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        {/* The message list; screen readers announce new messages as they arrive */}
        <div className="gf-chat-list" ref={listRef} aria-live="polite">
          {items.map((item) => {
            switch (item.kind) {
              case 'bubble':
                return <ChatMessage key={item.id} message={item} />;
              case 'chips':
                return (
                  <QuickReplies key={item.id} onPick={(label) => void chat.send(label, true)} />
                );
              case 'picker':
                return (
                  <PackagePicker
                    key={item.id}
                    packages={item.packages}
                    onPick={(pkg) => {
                      returnFocus.current = false;
                      chat.pickPackage(item.id, pkg);
                    }}
                  />
                );
              case 'link':
                // The link itself scrolls to the form
                return (
                  <a
                    key={item.id}
                    className="gf-chat-link"
                    href="#booking"
                    onClick={() => {
                      returnFocus.current = false;
                      chat.followLink(item.id);
                    }}
                  >
                    {CHAT_TEXT.bookingLink}
                  </a>
                );
            }
          })}
        </div>
        <form
          className="gf-chat-form"
          onSubmit={(e) => {
            e.preventDefault(); // Enter or Send
            void chat.send(chat.input);
          }}
        >
          <input
            ref={inputRef}
            className="gf-chat-input"
            type="text"
            maxLength={MAX_LENGTH}
            placeholder={CHAT_TEXT.placeholder}
            autoComplete="off"
            aria-label={CHAT_TEXT.inputLabel}
            value={chat.input}
            disabled={busy}
            onChange={(e) => chat.setInput(e.target.value)}
          />
          <button className="gf-chat-send" type="submit" disabled={busy}>
            {CHAT_TEXT.send}
          </button>
        </form>
        <p className="gf-chat-note">{CHAT_TEXT.note}</p>
      </div>
      {/* The round button hides while the panel is open (the X in the header closes it) */}
      <button
        ref={toggleRef}
        className="gf-chat-toggle"
        type="button"
        aria-label={CHAT_TEXT.toggleLabel}
        aria-expanded={isOpen}
        aria-controls="gfChatPanel"
        hidden={isOpen}
        onClick={() => (isOpen ? close(true) : chat.openPanel())}
      >
        {/* Chat-bubble icon (an SVG drawing, so no image file is needed) */}
        <svg
          viewBox="0 0 24 24"
          width="26"
          height="26"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      </button>
    </div>
  );
}

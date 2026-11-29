// The chat widget's settings and wording.

export const HISTORY_SENT = 8; // how many recent messages n8n gets, so the AI remembers context
export const MAX_LENGTH = 500; // longest question a visitor can type

export const CHAT_TEXT = {
  title: 'GeeFam Assistant',
  toggleLabel: 'Chat with GeeFam',
  closeLabel: 'Close chat',
  inputLabel: 'Your message',
  placeholder: 'Type your question…',
  send: 'Send',
  note: 'Answers are automated. For bookings, use the booking form.',
  greeting:
    'Hi! I can answer questions about our packages, prices and how booking works. What are you planning?',
  // Shown after any button is used (quick replies, package buttons, "Open booking form")
  followUp: 'Can I help you with anything else?',
  error: "Sorry, I can't answer right now. Message us on Facebook or call 0923 873 3315.",
  typing: 'typing…',
  pickOne: 'Would you like to book this package?',
  pickMany: 'Which package would you like to book?',
  picked: (name: string) =>
    'Done! I added the ' +
    name +
    ' package to the booking form. Pick your rental dates there to see the total.',
  bookingLink: 'Open booking form',
  bookingLinkDone:
    "Great! You're now on the booking form. Fill in your details and pick your dates there to see your total.",
} as const;

export const QUICK_REPLIES = ['Package prices', 'How do I book?', 'Contact details'] as const;

// If a reply mentions any of these words, show an "Open booking form" link under it
export const BOOKING_WORDS = /\b(book|booking|bookings|booked|reserve|reservation)\b/i;

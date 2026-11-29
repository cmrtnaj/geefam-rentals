// The public site's fixed wording. Headings that contain line breaks or emphasis are written
// directly in their components.

export const NAV_LINKS = [
  { href: '#rentals', label: 'Our rentals' },
  { href: '#how-it-works', label: 'How it works' },
  { href: '#contact', label: 'Contact' },
] as const;

export const HERO = {
  eyebrow: 'From our family to yours',
  copy: 'Comfortable chairs and dependable tables for birthdays, weddings, family celebrations, company events, and every gathering in between. GeeFam Rentals helps make every gathering feel special.',
  trust: ['Straightforward Pricing', 'Flexible Quantities', 'Family-like Service'],
  artLabel: 'Illustration of event chairs and table',
  logoAlt: 'GeeFam Rentals logo — stacked white chairs and a table',
  notes: [
    { className: 'note-top', title: 'Every seat matters', text: 'Comfort for your guests' },
    { className: 'note-bottom', title: 'Made for gathering', text: 'From intimate to big events' },
  ],
} as const;

export const CATALOG = {
  tag: 'Here are our Packages!',
  title: 'Choose your setup',
  intro:
    'Ready-made sets for 15 to 50 guests, priced per day. Pick one or more, then add extra chairs (₱12 each) or tables (₱150 for 6-ft, ₱120 for 4-ft) in the booking form.',
} as const;

export const STEPS = {
  eyebrow: 'Simple from start to finish',
  title: 'Three steps to a ready setup',
  intro: 'A clear process keeps your event planning straightforward.',
  items: [
    {
      num: '01',
      title: 'Choose what you need',
      text: 'Browse the rental catalog and estimate the chairs and tables for your guests.',
    },
    {
      num: '02',
      title: 'Send your dates',
      text: 'Submit the rental details so the team can review availability and delivery needs.',
    },
    {
      num: '03',
      title: 'Get confirmation',
      text: 'Wait for approval and final pricing before treating the rental as confirmed.',
    },
  ],
} as const;

export const BOOKING_INFO = {
  eyebrow: 'Plan your event',
  intro:
    "Tell us what you're planning and how many items you need. Available dates are confirmed instantly. Dates already booked need our approval.",
  benefits: [
    {
      icon: 'check',
      title: 'Availability by date',
      text: 'Free dates are confirmed right away with a reference number by email.',
    },
    {
      icon: 'confirm',
      title: 'Personal confirmation',
      text: 'If your date is already taken, your request stays pending until we approve it.',
    },
    {
      icon: 'heart',
      title: 'Details that matter',
      text: 'Include delivery location in one request.',
    },
  ],
  formTitle: 'Rental booking request',
  formIntro: 'Fill out the details below. Fields marked required must be completed.',
} as const;

/**
 * The availability box. `initial` is the page's first wording, shown until availability is
 * first checked; after that it switches to the other three.
 */
export const AVAILABILITY_TEXT = {
  initial: {
    title: 'Choose your dates',
    status: '',
    copy: 'Pick a rental and return date to check availability.',
  },
  choose: {
    title: 'Choose your date',
    status: '',
    copy: 'Pick a rental date to check availability. The return date is set to the next day.',
  },
  available: {
    title: 'Items available',
    status: 'Instant confirmation',
    copy: 'Your booking will be confirmed automatically once you submit.',
  },
  conflict: {
    title: 'Not enough stock',
    status: 'Needs approval',
    copy: 'Some requested items are not fully available on these dates. We will review your request and email you the result.',
  },
} as const;

export const BOOKING_MESSAGES = {
  sendFailed: 'Sorry, we could not send your request. Please try again or message us directly.',
  stockWarningTitle: 'Needs administrator verification',
  stockWarning:
    'Your selected dates or requested items exceed our available stock, so the request is not confirmed yet. It requires additional processing by our team. Would you like to submit it for review?',
  calendarKey: 'Struck-through dates are at full capacity for your requested items.',
} as const;

export const CONTACT_SECTION = {
  eyebrow: 'Get in touch',
  title: 'Contact us',
  intro: 'Questions about your event? Message us on Facebook or give us a call.',
} as const;

export const FOOTER_TEXT = '© 2026 GeeFam Rentals';

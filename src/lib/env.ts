// Where the site sends its requests. Override any of these in a `.env` file (see
// `.env.example`); a missing or empty value uses the default below (today's local n8n).
const setting = (value: string | undefined, fallback: string) => value || fallback;

export const env = {
  // n8n webhook that receives each booking.
  // While testing use the "webhook-test" URL (click "Listen for test event" in n8n first).
  // When the workflow is Active, switch to the "/webhook/" Production URL.
  bookingUrl: setting(
    import.meta.env.VITE_BOOKING_URL,
    'http://localhost:5678/webhook/geefam-booking',
  ),

  // n8n "get availability" webhook (GET) — returns
  // {stock:{chairs,tables6,tables4}, usage:{"2026-11-05":{chairs,tables6,tables4}}}
  availabilityUrl: setting(
    import.meta.env.VITE_AVAILABILITY_URL,
    'http://localhost:5678/webhook/geefam-availability',
  ),

  // n8n admin webhook: every admin request goes to this one webhook.
  adminUrl: setting(import.meta.env.VITE_ADMIN_URL, 'http://localhost:5678/webhook/geefam-admin'),

  // n8n chat webhook. It must be the "/webhook/" Production URL and the workflow must be
  // Published, or the chat won't answer. When the site goes live, switch this to the
  // public address of your n8n (customers' browsers can't reach "localhost").
  chatUrl: setting(import.meta.env.VITE_CHAT_URL, 'http://localhost:5678/webhook/geefam-chat'),

  // Google Maps API key with Places API enabled. Leave '' to use a plain address box.
  googleMapsKey: import.meta.env.VITE_GOOGLE_MAPS_KEY ?? '',
} as const;

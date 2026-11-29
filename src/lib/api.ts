// Every request the site makes goes through here: the four n8n webhooks. URLs come from
// `env.ts`; request bodies, headers, timeouts and error handling match the old pages exactly.
import { env } from '@/lib/env';
import { stripEmoji } from '@/lib/text';
import type { AdminAction, AdminExtra } from '@/types/admin';
import type { Availability } from '@/types/availability';
import type { BookingReply, BookingRequest } from '@/types/booking';
import type { ChatMessage, ChatRequest } from '@/types/chat';

/** Thrown when n8n refuses the admin password (the page has already signed out). */
export class AuthError extends Error {}

export const ADMIN_TIMEOUT_MS = 20000; // give up after 20 s instead of loading forever
export const CHAT_TIMEOUT_MS = 25000; // give up waiting after 25 seconds

/**
 * Reads `value[key]` the way plain JavaScript does — including the TypeError on null — so an
 * unexpected n8n reply fails exactly as it did before. Values are passed on untouched.
 */
function field(value: unknown, key: string): unknown {
  if (value === null || value === undefined)
    throw new TypeError(`Cannot read properties of ${String(value)} (reading '${key}')`);
  return (value as Record<string, unknown>)[key];
}

/** GET `geefam-availability`. Missing parts of the reply count as "nothing reserved / no limit". */
export async function fetchAvailability(): Promise<Availability> {
  const r = await fetch(env.availabilityUrl);
  const d: unknown = await r.json();
  // The numbers are used exactly as n8n sends them (no conversion), like before.
  return {
    stock: field(d, 'stock') || {},
    usage: (field(d, 'usage') || {}) as Availability['usage'],
  };
}

/** POST a booking to `geefam-booking`. Throws on a network error or a non-2xx answer. */
export async function sendBooking(payload: BookingRequest): Promise<BookingReply> {
  const res = await fetch(env.bookingUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Status ' + res.status);
  const reply: unknown = await res.json().catch(() => ({}));
  return {
    status: field(reply, 'status'),
    reference: field(reply, 'reference'),
    estimatedTotal: field(reply, 'estimatedTotal'),
  };
}

/**
 * POST the conversation to `geefam-chat`. Returns '' on a timeout, network error or bad reply.
 * Any emojis in the reply are removed.
 */
export async function askChat(messages: ChatMessage[]): Promise<string> {
  const body: ChatRequest = { messages };
  try {
    const res = await fetch(env.chatUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(CHAT_TIMEOUT_MS),
    });
    if (res.ok) {
      const data: unknown = await res.json();
      const reply = field(data, 'reply');
      return typeof reply === 'string' ? stripEmoji(reply).trim() : ''; // the bot may add emojis
    }
  } catch {
    // timeout, no internet, or n8n not running — the caller shows the apology
  }
  return '';
}

/**
 * POST `{ action, ...extra }` to `geefam-admin` (all admin requests go to one webhook).
 * The password travels in the X-Admin-Key header and n8n's Header Auth checks it.
 */
export async function adminRequest(
  key: string,
  action: AdminAction,
  extra: AdminExtra = {},
): Promise<unknown> {
  let r: Response;
  try {
    r = await fetch(env.adminUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Admin-Key': key },
      body: JSON.stringify({ action, ...extra }),
      signal: AbortSignal.timeout(ADMIN_TIMEOUT_MS),
    });
  } catch (e) {
    if (e instanceof Error && e.name === 'TimeoutError')
      throw new Error('n8n took too long to answer (check the Supabase connection in n8n)', {
        cause: e,
      });
    throw e;
  }
  // n8n's Header Auth answers 403 (or 401) when the password is wrong
  if (r.status === 401 || r.status === 403) throw new AuthError('Not signed in');
  const d: unknown = await r.json().catch(() => ({}));
  // n8n answers 404 when the workflow isn't published; show that instead of "no data".
  // String(...) turns n8n's value into text exactly as `new Error(value)` always did.
  // eslint-disable-next-line @typescript-eslint/no-base-to-string
  if (!r.ok) throw new Error(String(field(d, 'message') || 'n8n answered ' + r.status));
  const error = field(d, 'error');
  // eslint-disable-next-line @typescript-eslint/no-base-to-string
  if (error) throw new Error(String(error));
  return d;
}

/** Reads the "load" reply's lists (n8n's reply must have both). */
export function loadReplyLists(d: unknown): { bookings: unknown; stock: unknown } {
  return { bookings: field(d, 'bookings'), stock: field(d, 'stock') };
}

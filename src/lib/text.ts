// Turning values into on-screen text the way the old pages did. React escapes HTML itself, so
// these only reproduce how missing values looked.

/** Like the old esc(): a missing value (null/undefined) shows as nothing. */
export const asText = (value: unknown): string =>
  // eslint-disable-next-line @typescript-eslint/no-base-to-string -- the same text as before
  String(value ?? '');

// Emoji pictures plus the invisible pieces that build them (skin tones, flags, keycaps, joiners).
// Digits, #, *, the peso sign and dashes are not touched.
const EMOJI =
  /[\p{Extended_Pictographic}\p{Emoji_Modifier}\p{Regional_Indicator}]|\u200D|\uFE0F|\u20E3/gu;

/** Removes emojis (the site shows none), then the spaces they leave behind. */
export const stripEmoji = (text: string): string =>
  text
    .replace(EMOJI, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/[ \t]+$/gm, '');

/** A message for any thrown value (n8n errors are always Error objects). */
export const errorMessage = (e: unknown): string => (e instanceof Error ? e.message : String(e));

// Turning values into on-screen text the way the old pages did. React escapes HTML itself, so
// these only reproduce how missing values looked.

/** Like the old esc(): a missing value (null/undefined) shows as nothing. */
export const asText = (value: unknown): string =>
  // eslint-disable-next-line @typescript-eslint/no-base-to-string -- the same text as before
  String(value ?? '');

/** A message for any thrown value (n8n errors are always Error objects). */
export const errorMessage = (e: unknown): string => (e instanceof Error ? e.message : String(e));

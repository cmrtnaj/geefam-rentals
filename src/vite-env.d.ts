/// <reference types="vite/client" />

/** Optional settings read from `.env` (see `.env.example`); defaults live in `src/lib/env.ts`. */
interface ImportMetaEnv {
  readonly VITE_BOOKING_URL?: string;
  readonly VITE_AVAILABILITY_URL?: string;
  readonly VITE_ADMIN_URL?: string;
  readonly VITE_CHAT_URL?: string;
  readonly VITE_GOOGLE_MAPS_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

import { createContext, useContext } from 'react';
import type { AdminAction, AdminExtra } from '@/types/admin';

export interface AdminAuthValue {
  /** Signed in: the dashboard shows; otherwise the login form does. */
  signedIn: boolean;
  /** The message under the password box. */
  loginMessage: string;
  password: string;
  setPassword: (value: string) => void;
  /**
   * Goes up by one at every sign-out. Data and the details pop-up from an earlier session stop
   * showing, as when the old page cleared them on sign-out.
   */
  session: number;
  /** The current session number (also inside async code that started earlier). */
  currentSession: () => number;
  /** Sends `{ action, ...extra }` with the password; a refused password signs out. */
  call: (action: AdminAction, extra?: AdminExtra) => Promise<unknown>;
  /** The login form: n8n checks the password by loading the data once. */
  signIn: () => Promise<void>;
  /** Back to the login screen with a message (n8n stopped accepting the saved password). */
  signOut: (message?: string) => void;
  /** The "Sign out" button: forget the password and reload the page. */
  signOutAndReload: () => void;
}

export const AdminAuthContext = createContext<AdminAuthValue | null>(null);

export function useAdminAuth(): AdminAuthValue {
  const value = useContext(AdminAuthContext);
  if (!value) throw new Error('useAdminAuth must be used inside <AdminAuthProvider>');
  return value;
}

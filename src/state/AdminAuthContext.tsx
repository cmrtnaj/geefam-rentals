// Sign-in: the password is sent to n8n with every request (X-Admin-Key header), and the
// n8n admin webhook's Header Auth checks it. Nothing secret is stored in the site.
// To change the password, change the value of the Header Auth credential in n8n.
import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import { adminRequest, AuthError } from '@/lib/api';
import { errorMessage } from '@/lib/text';
import { AdminAuthContext, type AdminAuthValue } from '@/state/useAdminAuth';
import type { AdminAction, AdminExtra } from '@/types/admin';

/** The password is kept for this browser tab only (sessionStorage), under this key. */
const STORAGE_KEY = 'gfkey';
/** Still signed in after a refresh? n8n re-checks the saved password on the first load. */
const SAVED_KEY = sessionStorage.getItem(STORAGE_KEY) || '';

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const key = useRef(SAVED_KEY);
  const sessionRef = useRef(0);
  const [signedIn, setSignedIn] = useState(Boolean(SAVED_KEY));
  const [session, setSession] = useState(0);
  const [loginMessage, setLoginMessage] = useState('');
  const [password, setPassword] = useState('');

  // Back to the login screen (wrong password, or n8n stopped accepting the saved one)
  const signOut = useCallback((message = '') => {
    key.current = '';
    sessionStorage.removeItem(STORAGE_KEY);
    sessionRef.current += 1;
    setSession(sessionRef.current); // empties the data and closes the details pop-up
    setSignedIn(false); // also stops the 60-second auto-refresh
    setPassword('');
    setLoginMessage(message);
  }, []);

  const call = useCallback(
    async (action: AdminAction, extra?: AdminExtra) => {
      try {
        return await adminRequest(key.current, action, extra);
      } catch (e) {
        if (e instanceof AuthError) signOut('Wrong password, or your sign-in has expired.');
        throw e;
      }
    },
    [signOut],
  );

  const signIn = useCallback(async () => {
    key.current = password;
    setLoginMessage('Checking…');
    try {
      await call('load'); // n8n checks the password; a wrong one signs out with a message
    } catch (er) {
      if (!(er instanceof AuthError))
        setLoginMessage(
          er instanceof TypeError ? 'Could not reach n8n — is it running?' : errorMessage(er),
        );
      key.current = '';
      return;
    }
    sessionStorage.setItem(STORAGE_KEY, key.current);
    setLoginMessage('');
    setSignedIn(true); // the dashboard loads its data and refreshes it every 60 s
  }, [call, password]);

  const signOutAndReload = useCallback(() => {
    sessionStorage.removeItem(STORAGE_KEY);
    location.reload();
  }, []);

  const currentSession = useCallback(() => sessionRef.current, []);

  const value = useMemo<AdminAuthValue>(
    () => ({
      signedIn,
      loginMessage,
      password,
      setPassword,
      session,
      currentSession,
      call,
      signIn,
      signOut,
      signOutAndReload,
    }),
    [
      signedIn,
      loginMessage,
      password,
      session,
      currentSession,
      call,
      signIn,
      signOut,
      signOutAndReload,
    ],
  );
  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

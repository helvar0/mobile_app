import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import * as authApi from '@/features/auth/auth-api';
import {
  endSession,
  ensureFreshSession,
  getSession,
  initializeSession,
  startSession,
  subscribe,
  updateSession,
} from '@/features/auth/session-store';
import type { StoredSession } from '@/features/auth/token-storage';

type SessionState =
  | { status: 'loading' }
  | { status: 'signedOut' }
  | { status: 'signedIn'; session: StoredSession };

type SessionContextValue = {
  state: SessionState;
  /** Calls the BFF; throws ApiError on failure so the screen can show the message. */
  signIn: (identity: string, password: string) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const SessionContext = createContext<SessionContextValue | null>(null);

function toState(session: StoredSession | null): SessionState {
  return session ? { status: 'signedIn', session } : { status: 'signedOut' };
}

export function SessionProvider({ children }: Readonly<{ children: ReactNode }>) {
  const [state, setState] = useState<SessionState>({ status: 'loading' });

  useEffect(() => {
    // Any change in the store (login, refresh, forced sign-out) re-renders the guards.
    const unsubscribe = subscribe((session) => setState(toState(session)));
    initializeSession()
      .then((session) => setState(toState(session)))
      .catch(() => setState({ status: 'signedOut' }));
    return unsubscribe;
  }, []);

  useEffect(() => {
    // Timers don't run while the app is in the background, so check on every return.
    const subscription = AppState.addEventListener('change', (appState) => {
      if (appState === 'active' && getSession()) {
        ensureFreshSession().catch(() => undefined);
      }
    });
    return () => subscription.remove();
  }, []);

  const signIn = useCallback(async (identity: string, password: string) => {
    const response = await authApi.login(identity.trim(), password);
    await startSession({
      accessToken: response.accessToken,
      refreshToken: response.refreshToken,
      requiresPasswordChange: response.requiresPasswordChange === true,
    });
  }, []);

  const changePassword = useCallback(async (currentPassword: string, newPassword: string) => {
    await authApi.changePassword(currentPassword, newPassword);
    await updateSession({ requiresPasswordChange: false });
  }, []);

  const signOut = useCallback(async () => {
    const session = getSession();
    if (session) {
      // Best effort: the local session is cleared even if the server call fails.
      await authApi.logout(session.accessToken).catch(() => undefined);
    }
    await endSession();
  }, []);

  const value = useMemo(
    () => ({ state, signIn, changePassword, signOut }),
    [state, signIn, changePassword, signOut]
  );

  return <SessionContext value={value}>{children}</SessionContext>;
}

export function useSession(): SessionContextValue {
  const value = use(SessionContext);
  if (!value) throw new Error('useSession must be used inside <SessionProvider>');
  return value;
}

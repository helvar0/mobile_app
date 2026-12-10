import {
  clearSession,
  loadSession,
  saveSession,
  type StoredSession,
} from '@/features/auth/token-storage';
import { ApiError, apiRequest, type RequestOptions } from '@/lib/api';
import { expiresWithin } from '@/lib/jwt';

/**
 * Single source of truth for the session outside React. Screens read it through
 * `useSession()`; API modules call `authRequest()`, which refreshes tokens as needed.
 */

/** Refresh when the access token has less than this left (same margin as the web app). */
const REFRESH_MARGIN_MS = 60 * 60 * 1000;

/** The session can't be recovered: the user has been signed out. */
export class SessionExpiredError extends ApiError {
  constructor() {
    super('Tu sesión ha expirado. Inicia sesión de nuevo.', 401);
    this.name = 'SessionExpiredError';
  }
}

type Listener = (session: StoredSession | null) => void;

let current: StoredSession | null = null;
let refreshing: Promise<StoredSession> | null = null;
const listeners = new Set<Listener>();

function setCurrent(session: StoredSession | null) {
  current = session;
  listeners.forEach((listener) => listener(session));
}

export function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getSession(): StoredSession | null {
  return current;
}

/** Loads the stored session at startup and refreshes it if it's about to expire. */
export async function initializeSession(): Promise<StoredSession | null> {
  current = await loadSession();
  if (current) {
    await ensureFreshSession().catch(() => undefined);
  }
  return current;
}

export async function startSession(session: StoredSession): Promise<void> {
  await saveSession(session);
  setCurrent(session);
}

export async function updateSession(patch: Partial<StoredSession>): Promise<void> {
  if (!current) return;
  const next = { ...current, ...patch };
  await saveSession(next);
  setCurrent(next);
}

export async function endSession(): Promise<void> {
  await clearSession();
  setCurrent(null);
}

type RefreshResponse = { accessToken: string; refreshToken: string };

/**
 * Exchanges the refresh token for a new pair. The backend rotates (invalidates) the old
 * refresh token, so concurrent callers share one in-flight request.
 */
export function refreshSession(): Promise<StoredSession> {
  refreshing ??= doRefresh().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

async function doRefresh(): Promise<StoredSession> {
  const session = current;
  if (!session) throw new SessionExpiredError();

  try {
    const tokens = await apiRequest<RefreshResponse>('auth/refresh', {
      method: 'POST',
      headers: { 'x-refresh-token': session.refreshToken },
    });
    const next: StoredSession = {
      ...session,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
    await saveSession(next);
    setCurrent(next);
    return next;
  } catch (error) {
    // 401/403: the refresh token is invalid, expired or revoked → sign out.
    // Other errors (offline, 5xx, 429) keep the session so the user isn't logged out by a blip.
    if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
      await endSession();
      throw new SessionExpiredError();
    }
    throw error;
  }
}

/** Refreshes now if the access token is expired or close to it. */
export async function ensureFreshSession(): Promise<StoredSession> {
  if (!current) throw new SessionExpiredError();
  if (expiresWithin(current.accessToken, REFRESH_MARGIN_MS)) {
    return refreshSession();
  }
  return current;
}

type AuthRequestOptions = Omit<RequestOptions, 'token'> & {
  /**
   * Retry once after refreshing when the server answers 401. Turn off for endpoints whose
   * 401 is a business error (e.g. change-password's "Incorrect current password").
   */
  retryOnUnauthorized?: boolean;
};

/** `apiRequest` with a valid Bearer token, refreshing before and (once) after a 401. */
export async function authRequest<T>(path: string, options: AuthRequestOptions = {}): Promise<T> {
  const { retryOnUnauthorized = true, ...requestOptions } = options;
  const session = await ensureFreshSession();

  try {
    return await apiRequest<T>(path, { ...requestOptions, token: session.accessToken });
  } catch (error) {
    if (retryOnUnauthorized && error instanceof ApiError && error.status === 401) {
      const refreshed = await refreshSession();
      return apiRequest<T>(path, { ...requestOptions, token: refreshed.accessToken });
    }
    throw error;
  }
}

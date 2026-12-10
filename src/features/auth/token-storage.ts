import * as SecureStore from 'expo-secure-store';

/** Tokens live in the Keychain (iOS) / Keystore (Android), never in plain storage. */
const KEYS = {
  accessToken: 'accessToken',
  refreshToken: 'refreshToken',
  requiresPasswordChange: 'requiresPasswordChange',
} as const;

export type StoredSession = {
  accessToken: string;
  refreshToken: string;
  requiresPasswordChange: boolean;
};

export async function loadSession(): Promise<StoredSession | null> {
  const [accessToken, refreshToken, requiresPasswordChange] = await Promise.all([
    SecureStore.getItemAsync(KEYS.accessToken),
    SecureStore.getItemAsync(KEYS.refreshToken),
    SecureStore.getItemAsync(KEYS.requiresPasswordChange),
  ]);
  if (!accessToken || !refreshToken) return null;
  return { accessToken, refreshToken, requiresPasswordChange: requiresPasswordChange === 'true' };
}

export async function saveSession(session: StoredSession): Promise<void> {
  await Promise.all([
    SecureStore.setItemAsync(KEYS.accessToken, session.accessToken),
    SecureStore.setItemAsync(KEYS.refreshToken, session.refreshToken),
    SecureStore.setItemAsync(KEYS.requiresPasswordChange, String(session.requiresPasswordChange)),
  ]);
}

export async function clearSession(): Promise<void> {
  await Promise.all(Object.values(KEYS).map((key) => SecureStore.deleteItemAsync(key)));
}

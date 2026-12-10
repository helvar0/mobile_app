/**
 * Reads the `exp` claim (seconds since epoch) from a JWT without verifying it.
 * Only used to decide when to refresh; the server still validates every token.
 */
export function getTokenExpiryMs(token: string): number | null {
  const payload = token.split('.')[1];
  if (!payload) return null;
  try {
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const { exp } = JSON.parse(atob(padded)) as { exp?: unknown };
    return typeof exp === 'number' ? exp * 1000 : null;
  } catch {
    return null;
  }
}

/** True if the token is expired or expires within `marginMs`. Unknown expiry counts as valid. */
export function expiresWithin(token: string, marginMs: number): boolean {
  const expiry = getTokenExpiryMs(token);
  return expiry !== null && expiry - Date.now() <= marginMs;
}

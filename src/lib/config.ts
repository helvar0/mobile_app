/**
 * Base URL of the EasyMarket BFF, ending in a slash (e.g. http://192.168.1.67:3001/bff/v1/).
 * A phone can't reach `localhost` on your computer, so use the computer's LAN IP.
 * Set it in `.env.local` (not committed); see `.env.example`.
 */
const rawApiUrl = process.env.EXPO_PUBLIC_API_URL;

if (!rawApiUrl) {
  throw new Error(
    'EXPO_PUBLIC_API_URL is not set. Copy .env.example to .env.local and restart `npx expo start`.'
  );
}

export const API_URL = rawApiUrl.endsWith('/') ? rawApiUrl : `${rawApiUrl}/`;

/**
 * Country sent on signup. It must exist in the backend's `pais` table, which currently
 * only has 'VE'. (The web app derives it from the browser locale, which fails elsewhere.)
 */
export const SIGNUP_COUNTRY = 'VE';

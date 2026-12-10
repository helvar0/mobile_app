# front_pwa → mobile_app migration

Source: `../front_pwa` on branch **master** (Vite + React 18 web app). Target: this Expo app (SDK 58, iOS + Android).
Backend stays as is: the app is an HTTP client of the BFF (`../api_monorepo/apps/bff`).

Approach: rebuild each screen natively, highest value first. The web app is small, so the
"run the web UI in a webview first" (DOM component) step was skipped.

## Screens

| Web route / component | Native route | Status |
|---|---|---|
| `/` → LoginPage → FormLoginPage | `src/app/login.tsx` | Done, tested on a phone against the BFF |
| `/market/change-password` | `src/app/change-password.tsx` | Done |
| `/market` → DashboardPage | `src/app/index.tsx` | Placeholder + sign out. Web version now has content (incl. passkey setup) |
| LoginPage → RecoveryFormLogin ("¿Olvidaste tu contraseña?") | `src/app/recover-password.tsx` | Done (error path tested; success path not, it resets the password) |
| LoginPage → SignupPage (ValidateUserData → InfoDataForm → PasswordForm, Redux `authSlice.formData`) | `src/app/signup/*` (modal: `index` → `personal` → `password` → `done`) | Done. Validation/conflict paths tested; a real signup not yet (creates an account + sends email) |
| `/activate-account` → ActivateAccount | deep link `easymarket://activate-account` | To do |
| `/market/unit-measurements` → UnitMeasurement (+ drawer, mobile cards) | — | To do. Drawer → bottom sheet |
| `/market/polygons` → Polygon (+ drawer, mobile cards) | — | To do. Map → `react-native-maps` or `expo-maps` |
| Passkey login / register (`@simplewebauthn/browser`, `usePasskey`) | — | To do. WebAuthn doesn't exist on native; needs a native passkey library + associated domains, or biometrics via `expo-local-authentication` |
| Tutorial carousel (steps 1–5, Leaflet map in step 2) | — | To do |
| MainLayout sidebar / footer | — | To do, as native tabs (Dashboard, Unidades, Polígonos) |
| Google / Apple buttons | — | Needs `expo-auth-session` / Apple sign-in |

## Already decided

- HTTP: `fetch` wrapper in `src/lib/api.ts` (no axios). Base URL from `EXPO_PUBLIC_API_URL`.
- Tokens: `expo-secure-store` (`src/features/auth/token-storage.ts`), not localStorage.
- Auth routing: `Stack.Protected` guards in `src/app/_layout.tsx` decide which screens exist.
- Error toasts → inline `ErrorBanner`.
- Backend error messages are English; `src/lib/api.ts` translates the known ones to Spanish.
- Signup sends `id_pais: 'VE'` (`SIGNUP_COUNTRY` in `src/lib/config.ts`): it's the only row in the `pais` table.
  The web derives it from the browser locale, which breaks registration outside Venezuela.
- Signup has no phone field: the backend's RegisterDto has none, so the web's phone value is silently dropped.
- Brand colours from `front_pwa/src/assets/css/Colors.scss` → `src/constants/theme.ts`. Light mode only.

## Open items

- Token refresh: done in `src/features/auth/session-store.ts`, against the BFF's `POST auth/refresh` +
  `x-refresh-token` header (master's web app calls `auth/refresh-token` with a body, which no backend branch has).
- Backend security: `auth/recover` returns `tempPassword` in its response (API → BFF → client), so anyone who
  knows an email can take over that account. It also reveals whether an email exists (404).
- App identifiers (`ios.bundleIdentifier`, `android.package`) and a real icon/splash before any EAS build.

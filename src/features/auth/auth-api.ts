import { authRequest } from '@/features/auth/session-store';
import { apiRequest } from '@/lib/api';

/** Mirrors LoginResponse in api_monorepo/apps/bff/src/auth/dto/auth.dto.ts */
export type LoginResponse = {
  accessToken: string;
  refreshToken: string;
  requiresPasswordChange?: boolean;
};

export function login(identity: string, password: string) {
  return apiRequest<LoginResponse>('auth/login', {
    method: 'POST',
    body: { identity, password },
  });
}

/**
 * Generates a temporary password, emails it and flags the account for a password change.
 * The response also contains `tempPassword`; it is deliberately not typed or used here.
 */
export function recoverPassword(email: string) {
  return apiRequest<{ message: string }>('auth/recover', {
    method: 'POST',
    body: { email },
  });
}

export function changePassword(currentPassword: string, newPassword: string) {
  return authRequest<{ message: string }>('auth/change-password', {
    method: 'POST',
    body: { currentPassword, newPassword },
    // A 401 here means "Incorrect current password", not an expired token.
    retryOnUnauthorized: false,
  });
}

export function logout(accessToken: string) {
  return apiRequest<{ message: string }>('auth/logout', { method: 'POST', token: accessToken });
}

export type AvailabilityConflicts = { emailExists: boolean; usernameExists: boolean };

/** 200 when both are free; 409 ApiError with `data.conflicts` when either is taken. */
export function checkAvailability(email: string, username: string) {
  return apiRequest<{ message: string; conflicts: AvailabilityConflicts }>(
    'auth/check-availability',
    { query: { email, username } }
  );
}

/** Mirrors RegisterDto in api_monorepo/apps/bff/src/auth/dto/auth.dto.ts */
export type RegisterRequest = {
  nombre: string;
  apellido: string;
  /** Two-letter code; must exist in the `pais` table. */
  id_pais: string;
  genero: 'M' | 'F' | 'O' | 'N';
  /** YYYY-MM-DD */
  fecha_nacimiento: string;
  terminos_aceptados: boolean;
  email: string;
  username: string;
  password: string;
};

/** Creates an inactive account and emails an activation link. */
export function register(data: RegisterRequest) {
  return apiRequest<{ message: string; id_cuenta: string; email: string; username: string }>(
    'auth/register',
    { method: 'POST', body: data }
  );
}

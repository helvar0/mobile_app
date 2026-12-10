import { API_URL } from '@/lib/config';

const REQUEST_TIMEOUT_MS = 15_000;

/** Error carrying the message the backend sent, ready to show to the user. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number | null,
    /** Parsed JSON error body, for endpoints that send extra details (e.g. `conflicts`). */
    readonly data: unknown = null
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export type RequestOptions = {
  method?: 'GET' | 'POST';
  body?: unknown;
  query?: Record<string, string>;
  token?: string | null;
  headers?: Record<string, string>;
};

/** The backend answers in English; these are the messages users can actually hit. */
const SPANISH_MESSAGES: Record<string, string> = {
  'Invalid credentials': 'Usuario o contraseña incorrectos.',
  'Account is inactive': 'Tu cuenta aún no está activada. Revisa tu correo y abre el enlace de activación.',
  'Incorrect current password': 'La contraseña actual es incorrecta.',
  'User not found': 'No encontramos una cuenta con ese email.',
  'Email already in use': 'Este email ya está registrado.',
  'Username already in use': 'Este nombre de usuario ya está en uso.',
  'Both email and username are already in use': 'El email y el nombre de usuario ya están en uso.',
  'Password is too weak.': 'La contraseña no cumple los requisitos de seguridad.',
  'New password is too weak.': 'La nueva contraseña no cumple los requisitos de seguridad.',
  'Invalid or expired refresh token': 'Tu sesión ha expirado. Inicia sesión de nuevo.',
};

const translate = (message: string) => SPANISH_MESSAGES[message] ?? message;

/**
 * NestJS errors look like `{ message: string | string[], statusCode }`.
 * Validation errors send an array; join them one per line, as the web app did.
 */
function messageFromBody(body: unknown): string | null {
  if (body && typeof body === 'object' && 'message' in body) {
    const { message } = body as { message: unknown };
    if (Array.isArray(message)) return message.map(String).map(translate).join('\n');
    if (typeof message === 'string') return translate(message);
  }
  return null;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, query, token, headers = {} } = options;
  const queryString = query ? `?${new URLSearchParams(query).toString()}` : '';

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}${queryString}`, {
      method,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new ApiError(
      'No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.',
      null
    );
  } finally {
    clearTimeout(timeout);
  }

  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const message =
      response.status === 429
        ? 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.'
        : (messageFromBody(data) ?? 'Ha ocurrido un error en la petición');
    throw new ApiError(message, response.status, data);
  }

  return data as T;
}

import Constants from 'expo-constants';
import { Platform } from 'react-native';

// The real HTTP client the mock/api/* functions now call instead of
// reading local arrays. EXPO_PUBLIC_* is safe to inline — it is a base URL,
// not a secret — see https://docs.expo.dev/guides/environment-variables/.
const API_PORT = 4000;

// On web, "localhost" in the browser is the same machine as the dev server,
// so it reaches the API directly. On a phone (Expo Go) or in a simulator,
// "localhost" means the phone itself, which has no API server running — the
// request must go to the computer's LAN IP instead. Constants.expoConfig
// .hostUri is the address the Expo dev server is already using to talk to
// this device (e.g. "192.168.1.42:8081" when running `expo start` on the
// same Wi-Fi network), so its host works for the API too, just on port 4000.
function resolveApiBaseUrl(): string {
  const explicitUrl = process.env.EXPO_PUBLIC_API_URL;
  if (explicitUrl) {
    return explicitUrl;
  }
  if (Platform.OS === 'web') {
    return `http://localhost:${API_PORT}/api`;
  }
  const hostUri = Constants.expoConfig?.hostUri;
  const host = hostUri?.split(':')[0];
  if (host) {
    return `http://${host}:${API_PORT}/api`;
  }
  return `http://localhost:${API_PORT}/api`;
}

// Exported for links the app opens outside fetch (e.g. the certificate image).
export const API_BASE_URL = resolveApiBaseUrl();

let authToken: string | null = null;

export function setAuthToken(token: string | null): void {
  authToken = token;
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// Called once from AuthProvider so a 401 from anywhere clears the session
// and (via the auth-gated navigator) sends the user back to the login
// screen, instead of leaving a dead session that keeps failing.
let unauthorizedHandler: (() => void) | null = null;
export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

// A tiny pub-sub so screens never need their own try/catch just to avoid a
// raw error overlay — apiRequest reports every failure here, and a single
// <GlobalErrorBanner/> near the root shows it as a friendly message.
type ErrorListener = (message: string) => void;
const errorListeners = new Set<ErrorListener>();
export function onApiError(listener: ErrorListener): () => void {
  errorListeners.add(listener);
  return () => errorListeners.delete(listener);
}
function notifyError(message: string): void {
  errorListeners.forEach((listener) => listener(message));
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  auth?: boolean;
  // true: don't show the global error banner (the screen shows its own
  // message instead, e.g. "this certificate code is not valid").
  silent?: boolean;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = true, silent = false } = options;

  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (auth && authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }

    const response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });

    if (response.status === 204) {
      return undefined as T;
    }

    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      const message =
        payload && typeof payload.error === 'string' ? payload.error : `Request failed (${response.status})`;
      throw new ApiError(response.status, message);
    }
    return payload as T;
  } catch (error) {
    if (error instanceof ApiError) {
      // A 401 only means "your session is invalid" when this was an
      // authenticated call (auth: true) that had a token attached — e.g. an
      // expired JWT on GET /me/dashboard. A 401 from a public call like
      // /auth/login (auth: false) means "wrong email or password", and must
      // show the server's real message, not log anyone out.
      if (error.status === 401 && auth) {
        unauthorizedHandler?.();
        notifyError('Your session has expired. Please log in again.');
      } else {
        if (!silent) notifyError(error.message);
      }
      throw error;
    }
    // Re-thrown so callers that do want to react (e.g. a form showing a
    // field error) still can — the global unhandledrejection listener below
    // is what stops this from ever reaching the user as a raw overlay.
    if (!silent) notifyError('Something went wrong. Please try again.');
    throw new ApiError(0, 'Network request failed');
  }
}

// Last-resort safety net: every apiRequest failure is already reported via
// notifyError() above, so if a screen's own promise chain has no .catch,
// silence the rejection here instead of letting it surface as a crash
// overlay — the friendly banner (and, for 401s, the redirect to login) is
// the thing the user actually sees.
if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
  window.addEventListener('unhandledrejection', (event) => {
    if (event.reason instanceof ApiError) {
      event.preventDefault();
    }
  });
}

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  const parts = token.split('.');
  if (parts.length !== 3) {
    return null;
  }
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    if (typeof atob !== 'function') {
      return null;
    }
    return JSON.parse(atob(padded)) as Record<string, unknown>;
  } catch {
    return null;
  }
}

// Structural + expiry check only — the real signature check happens
// server-side on every request. This just stops the app from confidently
// treating a stale/malformed/expired token (e.g. left over from an old
// session) as a valid login before the first API call has a chance to run.
export function isTokenValid(token: string | null | undefined): boolean {
  if (!token) {
    return false;
  }
  const payload = decodeJwtPayload(token);
  if (!payload || typeof payload.exp !== 'number') {
    return false;
  }
  return payload.exp * 1000 > Date.now();
}

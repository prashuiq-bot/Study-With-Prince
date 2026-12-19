import { Capacitor } from '@capacitor/core';

// Lightweight API helper keeping Bearer tokens strictly in JS memory (never in localStorage!)
// On web, calls stay same-origin ("/api/..."). Inside the Capacitor Android APK, relative
// paths are prefixed with VITE_API_BASE_URL (or the deployed HTTPS backend URL).
const DEFAULT_NATIVE_API_BASE =
  'https://ais-pre-baxijzjpymjhpfxt4wl2p5-1024064668484.asia-northeast1.run.app';

export function resolveApiUrl(url: string): string {
  if (/^https?:\/\//i.test(url)) return url;
  const configuredBase = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
  const base = configuredBase || (Capacitor.isNativePlatform() ? DEFAULT_NATIVE_API_BASE : '');
  if (!base) return url;
  return `${base}${url.startsWith('/') ? url : `/${url}`}`;
}

let studentToken = '';
let adminToken = '';

export function setStudentToken(token: string): void {
  studentToken = token;
}

export function getStudentToken(): string {
  return studentToken;
}

export function setAdminToken(token: string): void {
  adminToken = token;
}

export function getAdminToken(): string {
  return adminToken;
}

const REQUEST_TIMEOUT_MS = 15_000;

function toFriendlyNetworkError(err: unknown): Error {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return new Error('No internet connection. Please check your Wi-Fi or mobile data and try again.');
  }
  if (err instanceof Error) {
    if (err.name === 'AbortError') {
      return new Error('The server took too long to respond. Please check your network and try again.');
    }
    const lower = err.message.toLowerCase();
    if (
      lower.includes('failed to fetch') ||
      lower.includes('networkerror') ||
      lower.includes('network request failed') ||
      lower.includes('load failed')
    ) {
      return new Error(
        'Unable to reach the Study With Prince server right now. Please check your internet connection or try again in a moment.'
      );
    }
    return err;
  }
  return new Error('Unable to connect to the server. Please try again.');
}

async function fetchWithTimeout(url: string, init: RequestInit, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

export async function apiFetch<T>(
  url: string,
  options: RequestInit & { auth?: 'student' | 'admin' | 'auto'; timeoutMs?: number } = {}
): Promise<T> {
  const { auth = 'auto', timeoutMs = REQUEST_TIMEOUT_MS, ...fetchInit } = options;
  const headers = new Headers(fetchInit.headers || {});
  if (fetchInit.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const token =
    auth === 'admin'
      ? adminToken
      : auth === 'student'
        ? studentToken
        : adminToken || studentToken;
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const targetUrl = resolveApiUrl(url);
  const method = (fetchInit.method || 'GET').toUpperCase();
  const maxAttempts = method === 'GET' ? 2 : 1;

  let lastErr: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetchWithTimeout(targetUrl, { ...fetchInit, headers }, timeoutMs);
      let payload: Record<string, unknown> = {};
      try {
        payload = (await res.json()) as Record<string, unknown>;
      } catch {
        payload = {};
      }
      if (!res.ok) {
        const errMsg =
          typeof payload.error === 'string'
            ? payload.error
            : res.status === 404
              ? 'Server endpoint unavailable right now. Please try again shortly.'
              : res.status === 429
                ? 'Too many requests right now. Please wait a moment and try again.'
                : res.status >= 500
                  ? 'The server is temporarily busy. Please try again in a moment.'
                  : `Request failed (${res.status})`;
        throw new Error(errMsg);
      }
      return payload as T;
    } catch (err) {
      lastErr = err;
      const isNetworkFailure =
        err instanceof TypeError || (err instanceof Error && err.name === 'AbortError');
      if (attempt < maxAttempts && isNetworkFailure) {
        await new Promise((r) => window.setTimeout(r, 400));
        continue;
      }
      throw toFriendlyNetworkError(err);
    }
  }
  throw toFriendlyNetworkError(lastErr);
}

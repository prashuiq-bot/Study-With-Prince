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

export async function apiFetch<T>(
  url: string,
  options: RequestInit & { auth?: 'student' | 'admin' | 'auto' } = {}
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const authMode = options.auth || 'auto';
  const token =
    authMode === 'admin'
      ? adminToken
      : authMode === 'student'
        ? studentToken
        : adminToken || studentToken;
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(resolveApiUrl(url), { ...options, headers });
  let payload: Record<string, unknown> = {};
  try {
    payload = (await res.json()) as Record<string, unknown>;
  } catch {
    payload = {};
  }
  if (!res.ok) {
    const errMsg = typeof payload.error === 'string' ? payload.error : `Request failed (${res.status})`;
    throw new Error(errMsg);
  }
  return payload as T;
}

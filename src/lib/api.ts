import { Capacitor } from '@capacitor/core';

// Lightweight API helper keeping Bearer tokens strictly in JS memory (never in localStorage!)
// On web, calls stay same-origin ("/api/..."). Inside the Capacitor Android APK, relative
// paths are prefixed with VITE_API_BASE_URL (or the configured public HTTPS backend URL).
const DEFAULT_NATIVE_API_BASE =
  'https://ais-pre-baxijzjpymjhpfxt4wl2p5-1024064668484.asia-northeast1.run.app';

function isDisallowedProdBase(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase();
    if (parsed.protocol !== 'https:') return true;
    if (host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0') return true;
    if (host.startsWith('ais-dev-')) return true;
    return false;
  } catch {
    return true;
  }
}

export function getResolvedApiBase(): string {
  const configured = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
  if (configured) {
    if (import.meta.env.PROD && isDisallowedProdBase(configured)) {
      return '';
    }
    return configured;
  }
  if (Capacitor.isNativePlatform()) {
    return DEFAULT_NATIVE_API_BASE;
  }
  return '';
}

export function resolveApiUrl(url: string): string {
  if (/^https?:\/\//i.test(url)) return url;
  const base = getResolvedApiBase();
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
        'Cannot connect to the Study With Prince server right now. Please make sure your internet is working and the backend server is published online.'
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

  // Fail clearly on native Android if no valid public HTTPS backend URL is configured
  if (Capacitor.isNativePlatform() && !getResolvedApiBase()) {
    throw new Error(
      'App backend URL is not configured for production. Please set VITE_API_BASE_URL to your live HTTPS server URL.'
    );
  }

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
              ? 'Server endpoint not found. Please confirm the Study With Prince backend is published and running online.'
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

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(mb < 10 ? 2 : 1)} MB`;
}

export function uploadBinaryWithProgress<T>(
  url: string,
  method: 'POST' | 'PUT',
  file: File,
  extraHeaders: Record<string, string>,
  onProgress?: (percent: number) => void
): Promise<T> {
  return new Promise((resolve, reject) => {
    if (Capacitor.isNativePlatform() && !getResolvedApiBase()) {
      reject(
        new Error(
          'App backend URL is not configured for production. Please set VITE_API_BASE_URL to your live HTTPS server URL.'
        )
      );
      return;
    }

    const xhr = new XMLHttpRequest();
    xhr.open(method, resolveApiUrl(url), true);
    xhr.timeout = 120_000;

    if (adminToken) {
      xhr.setRequestHeader('Authorization', `Bearer ${adminToken}`);
    }
    xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
    for (const [k, v] of Object.entries(extraHeaders)) {
      xhr.setRequestHeader(k, v);
    }

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable && onProgress) {
        const pct = Math.min(100, Math.round((ev.loaded / ev.total) * 100));
        onProgress(pct);
      }
    };

    xhr.onload = () => {
      let payload: Record<string, unknown> = {};
      try {
        payload = JSON.parse(xhr.responseText || '{}') as Record<string, unknown>;
      } catch {
        payload = {};
      }
      if (xhr.status >= 200 && xhr.status < 300) {
        if (onProgress) onProgress(100);
        resolve(payload as T);
      } else {
        const msg =
          typeof payload.error === 'string'
            ? payload.error
            : xhr.status === 413
              ? 'This file exceeds the maximum allowed size (15 MB).'
              : xhr.status === 401
                ? 'Admin session expired. Please sign in again.'
                : `Upload failed (${xhr.status}). Please try again.`;
        reject(new Error(msg));
      }
    };

    xhr.onerror = () => {
      reject(
        toFriendlyNetworkError(new Error('Failed to fetch'))
      );
    };

    xhr.ontimeout = () => {
      reject(new Error('Upload timed out. Please try again on a stronger connection.'));
    };

    xhr.send(file);
  });
}

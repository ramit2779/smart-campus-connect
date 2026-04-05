/**
 * Central API client. All backend calls must use this so URLs come from env.
 * Uses VITE_BACKEND_URL (dev and production); no hardcoded localhost.
 */
import { getBackendApiUrl } from '../config/env';

/**
 * @param {string} path - API path (e.g. '/parking/live', '/auth/login')
 * @param {RequestInit} [options]
 * @returns {Promise<Response>}
 */
export function fetchApi(path, options = {}) {
  const url = getBackendApiUrl(path);
  return fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    credentials: 'include',
  });
}

/** GET helper */
export function get(path) {
  return fetchApi(path, { method: 'GET' });
}

/** POST helper */
export function post(path, body) {
  return fetchApi(path, { method: 'POST', body: body != null ? JSON.stringify(body) : undefined });
}

/** PUT helper */
export function put(path, body) {
  return fetchApi(path, { method: 'PUT', body: body != null ? JSON.stringify(body) : undefined });
}

/** DELETE helper */
export function del(path) {
  return fetchApi(path, { method: 'DELETE' });
}

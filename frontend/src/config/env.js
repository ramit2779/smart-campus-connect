/**
 * Environment-based config for development and production.
 * No hardcoded host URLs or IPs. Set in .env (VITE_* are exposed by Vite).
 * Do NOT put server secrets here — only public/anon keys are safe in frontend.
 */
export const VITE_BACKEND_URL       = import.meta.env.VITE_BACKEND_URL       ?? '';
export const VITE_GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? '';
export const VITE_ML_URL = import.meta.env.VITE_ML_URL ?? '';
export const VITE_SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL ?? '';
export const VITE_SUPABASE_KEY = import.meta.env.VITE_SUPABASE_KEY ?? '';

/** Base URL for backend (no trailing slash). */
export const getBackendApiBase = () => (VITE_BACKEND_URL ? String(VITE_BACKEND_URL).replace(/\/$/, '') : '');

/** Full backend API URL for a path. Use for all API calls. Works in dev (proxy) and production. */
export const getBackendApiUrl = (path) => {
  const base = getBackendApiBase();
  const p = path.startsWith('/') ? path : `/${path}`;
  return base ? `${base}/api${p}` : `/api${p}`;
};

/** Base URL for ML service. */
export const getMlApiBase = () => (VITE_ML_URL ? String(VITE_ML_URL).replace(/\/$/, '') : '');

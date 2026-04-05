# Deployment Readiness Audit

**Date:** 2026-02-08  
**Scope:** smart-campus-connect (frontend, backend, ml-service)

---

## 1. No localhost references

| Area | Status | Notes |
|------|--------|------|
| Frontend `src/` | Pass | No localhost URLs; only comments documenting "no hardcoded localhost". API URLs from `import.meta.env.VITE_BACKEND_URL` / `getBackendApiUrl()`. |
| Frontend `vite.config.js` | Pass | Proxy target from `env.VITE_BACKEND_URL`; no hardcoded host. |
| Backend | Pass | No localhost in code. Port and CORS from `process.env`. |
| ML service | Pass | No localhost in code; PORT from env. |

**Verdict:** No localhost or 127.0.0.1 in source; all URLs come from environment.

---

## 2. No hardcoded credentials

| Area | Status | Notes |
|------|--------|------|
| Backend `config/config.js` | Pass | JWT_SECRET, SUPABASE_KEY, etc. from `process.env`. |
| Backend `data/users.js` | Pass | Seed admin password from `process.env.SEED_ADMIN_PASSWORD` only. If unset, seed accounts cannot log in. |
| Frontend | Pass | No secrets; only VITE_* (public/anon keys documented). |
| ML service | Pass | No credentials in code. |

**Verdict:** No hardcoded credentials. Set JWT_SECRET and SEED_ADMIN_PASSWORD (and optional SUPABASE_KEY, etc.) in .env.

---

## 3. Environment variables used everywhere

| Component | Env vars used |
|-----------|----------------|
| Frontend | VITE_BACKEND_URL, VITE_ML_URL, VITE_SUPABASE_URL, VITE_SUPABASE_KEY (via config/env.js and vite.config loadEnv). |
| Backend | PORT, JWT_SECRET, TOKEN_EXPIRY, NODE_ENV, FRONTEND_URL, SUPABASE_URL, SUPABASE_KEY, DATABASE_URL, ML_SERVICE_URL, SEED_ADMIN_PASSWORD (via config/config.js). |
| ML service | PORT, NODE_ENV (via config.js). |

**Verdict:** Configuration is env-driven; .env.example files document required/optional variables.

---

## 4. Backend listens on process.env.PORT

- `config/config.js`: `PORT = process.env.PORT || 5000`
- `server.js`: `app.listen(PORT, ...)` (dotenv loaded at top)
- `package.json`: `"start": "node server.js"`

**Verdict:** Backend uses process.env.PORT with a 5000 fallback for development.

---

## 5. ML service independent

- Own Express app in `ml-service/`; no imports from backend or frontend.
- Own `package.json`, `config.js`, `server.js`, routes, prediction module.
- PORT from `process.env.PORT`; health at GET /api/health; model init once at startup.

**Verdict:** ML service runs independently; deployable as a separate API.

---

## 6. Frontend production build works

- `npm run build` (vite build) completes successfully.
- Output directory: `dist/` (set in vite.config.js).
- No build errors; chunk size warning suppressed via chunkSizeWarningLimit.

**Verdict:** Production build verified; output in `dist/`.

---

## 7. CORS configured properly

- **Backend:** `app.js` uses `FRONTEND_URL` from env for CORS origin. In non-production, if FRONTEND_URL is unset, origin is `true` (reflects request origin). In production, FRONTEND_URL should be set to the frontend origin.
- **ML service:** `app.use(cors())` (open); can be tightened with env-based origin if needed.

**Verdict:** Backend CORS is env-controlled and production-safe when FRONTEND_URL is set.

---

## Summary

| Check | Result |
|-------|--------|
| 1. No localhost references | Pass |
| 2. No hardcoded credentials | Pass |
| 3. Env vars used everywhere | Pass |
| 4. Backend uses process.env.PORT | Pass |
| 5. ML service independent | Pass |
| 6. Frontend production build | Pass |
| 7. CORS configured properly | Pass |

**Deployment readiness:** All seven checks pass. Before deploy: set .env in each app (copy from .env.example), set JWT_SECRET and FRONTEND_URL in production, and ensure SEED_ADMIN_PASSWORD is set if using seed admin accounts.

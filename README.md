# Smart Campus Connect

Production-ready monorepo: **frontend**, **backend**, **ml-service**.

## Structure

```
smart-campus-connect/
├── frontend/     # React + Vite (CampusLink UI)
├── backend/      # Express API (auth, parking, students, health)
├── ml-service/   # Prediction API (occupancy, runs independently)
└── README.md
```

## Run

### Frontend
```bash
cd frontend
npm install
npm run dev
```
App: http://localhost:5173

### Backend
```bash
cd backend
npm install
cp .env.example .env   # edit if needed
npm run dev
```
API: http://localhost:5000

### ML Service (optional, independent)
```bash
cd ml-service
npm install
cp .env.example .env   # set PORT if needed
npm run dev
```
Runs independently; uses `PORT` from env. Endpoints: `GET /api/health`, `POST /api/predict/occupancy`.

## Environment

No hardcoded localhost or IPs; all URLs come from env.

- **frontend** (`.env` / `.env.example`): `VITE_BACKEND_URL`, `VITE_ML_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_KEY`. Vite proxy uses `VITE_BACKEND_URL` for `/api`.
- **backend** (`.env`): `PORT`, `JWT_SECRET`, `TOKEN_EXPIRY`, `NODE_ENV`, `FRONTEND_URL`, `SUPABASE_URL`, `SUPABASE_KEY`, `DATABASE_URL`, `ML_SERVICE_URL`.
- **ml-service** (`.env`): `PORT` (from env; no localhost in code), `NODE_ENV`. Model loads once at startup; suitable for low-memory deployment.

## Paths

- All import paths inside each package are relative to that package; no cross-package imports.
- Backend and ml-service run independently; frontend can call both via config/proxy.

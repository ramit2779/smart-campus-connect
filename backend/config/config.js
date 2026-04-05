import dotenv from 'dotenv';
dotenv.config();

/** Server port; fallback for development. */
export const PORT = process.env.PORT || 5000;

export const JWT_SECRET = process.env.JWT_SECRET;
export const TOKEN_EXPIRY = process.env.TOKEN_EXPIRY;
export const NODE_ENV = process.env.NODE_ENV;
export const FRONTEND_URL = process.env.FRONTEND_URL;
export const SUPABASE_URL = process.env.SUPABASE_URL;
export const SUPABASE_KEY = process.env.SUPABASE_KEY;
export const DATABASE_URL = process.env.DATABASE_URL;
export const ML_SERVICE_URL = process.env.ML_SERVICE_URL;

export const isProduction = NODE_ENV === 'production';

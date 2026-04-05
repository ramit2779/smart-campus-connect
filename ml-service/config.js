import dotenv from 'dotenv';
dotenv.config();

/** Port from env; fallback for local dev only. No hardcoded host/URL. */
export const PORT = Number(process.env.PORT) || 5001;
export const NODE_ENV = process.env.NODE_ENV || 'development';
export const isProduction = process.env.NODE_ENV === 'production';

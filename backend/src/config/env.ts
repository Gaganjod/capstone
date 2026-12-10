import dotenv from 'dotenv';

dotenv.config();

const defaultOrigins = ['http://localhost:3000', 'http://127.0.0.1:3000'];
const configuredOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

export const ENV = {
  PORT: Number(process.env.PORT) || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/adaptlearn_ai',
  JWT_SECRET: process.env.JWT_SECRET || 'adaptlearn_secret_key_jwt_2026_capstone',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'adaptlearn_refresh_secret_2026_capstone',
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN || '1h',
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '14d',
  ML_SERVICE_URL: process.env.ML_SERVICE_URL || 'http://127.0.0.1:8000',
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '',
  CLERK_PUBLISHABLE_KEY:
    process.env.CLERK_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || '',
  CLERK_SECRET_KEY: process.env.CLERK_SECRET_KEY || '',
  CLERK_ISSUER: process.env.CLERK_ISSUER || '',
  CORS_ORIGINS: configuredOrigins.length > 0 ? configuredOrigins : defaultOrigins,
  LEGACY_SQLITE_URL: process.env.DATABASE_URL || 'file:./dev.db',
};

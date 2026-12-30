import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
dotenv.config({ path: fileURLToPath(new URL('../../.env', import.meta.url)) });
export const env = {
  port: Number(process.env.PORT || 5000),
  host: process.env.HOST || '127.0.0.1',
  mongoUri: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpires: process.env.JWT_EXPIRES_IN || '8h',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
};
export function validateEnv() {
  if (!env.mongoUri || !env.jwtSecret || env.jwtSecret.length < 32) {
    throw new Error('Set MONGO_URI and a JWT_SECRET of at least 32 characters in backend/.env.');
  }
}
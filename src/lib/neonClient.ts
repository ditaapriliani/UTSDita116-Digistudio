import { neon } from '@neondatabase/serverless';

const dbUrl = import.meta.env.VITE_NEON_DB_URL;
if (!dbUrl) {
  throw new Error("Missing VITE_NEON_DB_URL in .env");
}

export const sql = neon(dbUrl);

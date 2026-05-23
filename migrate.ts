import { neon } from '@neondatabase/serverless';
import dotenv from 'dotenv';

dotenv.config();

// Try both VITE_ prefixed and non-prefixed DB URL
const dbUrl = process.env.VITE_NEON_DB_URL || process.env.NEON_DB_URL;

if (!dbUrl) {
  throw new Error("Missing VITE_NEON_DB_URL in .env");
}

const sql = neon(dbUrl);

async function migrate() {
  try {
    console.log("Adding image_path to services table...");
    await sql`ALTER TABLE services ADD COLUMN IF NOT EXISTS image_path TEXT`;
    console.log("Migration successful!");
  } catch (error) {
    console.error("Migration failed:", error);
  }
}

migrate();

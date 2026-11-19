import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "@/db/schema";

let pool: Pool | undefined;

export function getPool(): Pool {
  if (!pool) {
    const raw = process.env.DATABASE_URL;
    if (!raw) throw new Error("DATABASE_URL is not set");

    // Hosted Postgres (Supabase etc.) needs TLS; set DATABASE_SSL=true. Local Docker Postgres does not.
    // sslmode is removed from the URL so that it cannot override the explicit setting below.
    const url = new URL(raw);
    url.searchParams.delete("sslmode");
    const ssl = process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : undefined;

    // Serverless hosting opens many short-lived instances: keep the pool small.
    pool = new Pool({ connectionString: url.toString(), ssl, max: Number(process.env.DATABASE_POOL_MAX ?? 5) });
  }
  return pool;
}

export function getDb() {
  return drizzle(getPool(), { schema });
}

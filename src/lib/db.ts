import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

let cachedUrl = "";
let cachedClient: NeonQueryFunction<false, false> | null = null;

export function getSql() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not set. Add it in your local .env and Vercel project env vars.");
  }

  if (!cachedClient || cachedUrl !== databaseUrl) {
    cachedClient = neon(databaseUrl);
    cachedUrl = databaseUrl;
  }

  return cachedClient;
}

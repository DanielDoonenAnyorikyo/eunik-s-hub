import { neon } from "@neondatabase/serverless";
import { drizzle, type NeonHttpDatabase } from "drizzle-orm/neon-http";
import { ConfigError } from "@/lib/errors";
import * as schema from "./schema";

let db: NeonHttpDatabase<typeof schema> | null = null;

export function getDb() {
  if (db) return db;
  const url = process.env.DATABASE_URL;
  if (!url) throw new ConfigError("Database is not configured. Set DATABASE_URL.");
  db = drizzle(neon(url), { schema });
  return db;
}

import "./_env";
import bcrypt from "bcryptjs";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { admins } from "../src/lib/db/schema";

async function main() {
  const [email, password] = process.argv.slice(2);
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set.");
  if (!email || !password) throw new Error("Usage: npm run admin:create -- <email> <password>");
  if (password.length < 10) throw new Error("Password must be at least 10 characters.");

  const db = drizzle(neon(process.env.DATABASE_URL));
  const passwordHash = await bcrypt.hash(password, 12);
  await db
    .insert(admins)
    .values({ email: email.toLowerCase(), passwordHash })
    .onConflictDoUpdate({ target: admins.email, set: { passwordHash } });
  console.log(`Admin ready: ${email.toLowerCase()}`);
}

main().catch((e) => {
  console.error(e.message ?? e);
  process.exit(1);
});

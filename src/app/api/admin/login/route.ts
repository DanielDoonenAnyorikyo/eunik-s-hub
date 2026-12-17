import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { parseJson, route } from "@/lib/api";
import { createSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { admins } from "@/lib/db/schema";
import { ApiError } from "@/lib/errors";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validation";

let dummyHash: string | null = null;

export const POST = route(async (req) => {
  const ip = clientIp(req);
  if (!rateLimit(`login:${ip}`, 8, 10 * 60_000)) {
    throw new ApiError(429, "Too many sign-in attempts. Try again in a few minutes.");
  }
  const { email, password } = await parseJson(req, loginSchema);
  if (!rateLimit(`login:${ip}:${email}`, 5, 10 * 60_000)) {
    throw new ApiError(429, "Too many sign-in attempts. Try again in a few minutes.");
  }

  const [admin] = await getDb().select().from(admins).where(eq(admins.email, email));
  // Compare against a dummy hash when the account is missing so timing does not reveal valid emails.
  dummyHash ??= bcrypt.hashSync(randomUUID(), 12);
  const ok = await bcrypt.compare(password, admin?.passwordHash ?? dummyHash);
  if (!admin || !ok) throw new ApiError(401, "Incorrect email or password.");

  await createSession({ adminId: admin.id, email: admin.email });
  return NextResponse.json({ ok: true });
});

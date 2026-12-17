import { NextResponse } from "next/server";
import { route } from "@/lib/api";
import { destroySession, requireAdmin } from "@/lib/auth";

export const POST = route(async (req) => {
  await requireAdmin(req);
  await destroySession();
  return NextResponse.json({ ok: true });
});

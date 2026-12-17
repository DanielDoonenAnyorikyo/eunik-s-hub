import { NextResponse } from "next/server";
import { parseJson, route } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { getSettings, updateSettings } from "@/lib/queries";
import { settingsSchema } from "@/lib/validation";

export const GET = route(async (req) => {
  await requireAdmin(req);
  return NextResponse.json({ settings: await getSettings() });
});

export const PUT = route(async (req) => {
  await requireAdmin(req);
  const input = await parseJson(req, settingsSchema);
  return NextResponse.json({ settings: await updateSettings(input) });
});

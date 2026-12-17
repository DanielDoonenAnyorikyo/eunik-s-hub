import { NextResponse } from "next/server";
import { parseJson, route } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { createCategory, getCategories } from "@/lib/queries";
import { categoryInputSchema } from "@/lib/validation";

export const GET = route(async (req) => {
  await requireAdmin(req);
  return NextResponse.json({ categories: await getCategories() });
});

export const POST = route(async (req) => {
  await requireAdmin(req);
  const input = await parseJson(req, categoryInputSchema);
  return NextResponse.json({ category: await createCategory(input) }, { status: 201 });
});

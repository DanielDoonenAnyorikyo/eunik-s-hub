import { NextResponse } from "next/server";
import { parseId, parseJson, route } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { deleteCategory, updateCategory } from "@/lib/queries";
import { categoryInputSchema } from "@/lib/validation";

export const PUT = route<{ id: string }>(async (req, { params }) => {
  await requireAdmin(req);
  const id = parseId((await params).id);
  const input = await parseJson(req, categoryInputSchema);
  return NextResponse.json({ category: await updateCategory(id, input) });
});

export const DELETE = route<{ id: string }>(async (req, { params }) => {
  await requireAdmin(req);
  await deleteCategory(parseId((await params).id));
  return NextResponse.json({ ok: true });
});

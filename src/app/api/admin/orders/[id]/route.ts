import { NextResponse } from "next/server";
import { parseId, parseJson, route } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { deleteOrder, updateOrderStatus } from "@/lib/queries";
import { orderStatusSchema } from "@/lib/validation";

export const PATCH = route<{ id: string }>(async (req, { params }) => {
  await requireAdmin(req);
  const id = parseId((await params).id);
  const { status } = await parseJson(req, orderStatusSchema);
  return NextResponse.json({ order: await updateOrderStatus(id, status) });
});

export const DELETE = route<{ id: string }>(async (req, { params }) => {
  await requireAdmin(req);
  await deleteOrder(parseId((await params).id));
  return NextResponse.json({ ok: true });
});

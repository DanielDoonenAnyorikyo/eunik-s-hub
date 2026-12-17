import { NextResponse } from "next/server";
import { route } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { listOrders } from "@/lib/queries";

export const GET = route(async (req) => {
  await requireAdmin(req);
  return NextResponse.json({ orders: await listOrders() });
});

import { NextResponse } from "next/server";
import { parseJson, route } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { createProduct, listProducts } from "@/lib/queries";
import { productInputSchema } from "@/lib/validation";

export const GET = route(async (req) => {
  await requireAdmin(req);
  const q = new URL(req.url).searchParams.get("q") ?? undefined;
  const { items, total } = await listProducts({ q, includeInactive: true, limit: 200 });
  return NextResponse.json({ products: items, total });
});

export const POST = route(async (req) => {
  await requireAdmin(req);
  const input = await parseJson(req, productInputSchema);
  return NextResponse.json({ product: await createProduct(input) }, { status: 201 });
});

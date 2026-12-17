import { NextResponse } from "next/server";
import { z } from "zod";
import { parseJson, route } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { ApiError } from "@/lib/errors";
import { allProductImages, deleteProduct, getProductById, updateProduct } from "@/lib/queries";
import { deleteImageByUrl } from "@/lib/r2";
import { productInputSchema } from "@/lib/validation";

const uuid = z.string().uuid();
function productId(raw: string) {
  const r = uuid.safeParse(raw);
  if (!r.success) throw new ApiError(400, "Invalid product id.");
  return r.data;
}

export const GET = route<{ id: string }>(async (req, { params }) => {
  await requireAdmin(req);
  const product = await getProductById(productId((await params).id));
  if (!product) throw new ApiError(404, "Product not found.");
  return NextResponse.json({ product });
});

export const PUT = route<{ id: string }>(async (req, { params }) => {
  await requireAdmin(req);
  const id = productId((await params).id);
  const input = await parseJson(req, productInputSchema);
  return NextResponse.json({ product: await updateProduct(id, input) });
});

export const DELETE = route<{ id: string }>(async (req, { params }) => {
  await requireAdmin(req);
  const removed = await deleteProduct(productId((await params).id));
  await Promise.all(allProductImages(removed).map(deleteImageByUrl));
  return NextResponse.json({ ok: true });
});

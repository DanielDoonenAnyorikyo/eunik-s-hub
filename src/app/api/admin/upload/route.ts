import { NextResponse } from "next/server";
import { route } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { ApiError } from "@/lib/errors";
import { sniffImage, uploadImage } from "@/lib/r2";

export const runtime = "nodejs";
const MAX_BYTES = 5 * 1024 * 1024;

export const POST = route(async (req) => {
  await requireAdmin(req);
  const form = await req.formData();
  const files = form.getAll("file").filter((f): f is File => f instanceof File);
  if (!files.length) throw new ApiError(400, "No image received.");
  if (files.length > 10) throw new ApiError(400, "Upload at most 10 images at a time.");

  const urls: string[] = [];
  for (const file of files) {
    if (file.size > MAX_BYTES) throw new ApiError(400, "Each image must be 5MB or smaller.");
    const buf = Buffer.from(await file.arrayBuffer());
    const kind = sniffImage(buf);
    if (!kind) throw new ApiError(400, "Only JPG, PNG, WebP or AVIF images are allowed.");
    urls.push((await uploadImage(buf, kind)).url);
  }
  return NextResponse.json({ urls }, { status: 201 });
});

import { NextResponse } from "next/server";
import { parseJson, route } from "@/lib/api";
import { ApiError } from "@/lib/errors";
import { createOrder } from "@/lib/orders";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { orderInputSchema } from "@/lib/validation";

export const POST = route(async (req) => {
  if (!rateLimit(`order:${clientIp(req)}`, 10, 10 * 60_000)) {
    throw new ApiError(429, "Too many orders. Please wait a few minutes and try again.");
  }
  const input = await parseJson(req, orderInputSchema);
  const order = await createOrder(input);
  return NextResponse.json(order, { status: 201 });
});

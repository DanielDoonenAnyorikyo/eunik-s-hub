import { and, eq, inArray } from "drizzle-orm";
import { getDb } from "./db";
import { orders, products } from "./db/schema";
import { ApiError, isUniqueViolation } from "./errors";
import { unitPrice } from "./pricing";
import { getSettings } from "./queries";
import { randomCode } from "./slug";
import type { OrderInput } from "./validation";
import { buildOrderMessage, whatsappUrl } from "./whatsapp";
import type { OrderItem } from "@/types";

function newReference() {
  const d = new Date();
  const yymmdd = `${String(d.getUTCFullYear()).slice(2)}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`;
  return `EH-${yymmdd}-${randomCode(4)}`;
}

/** Validates the cart against live product data, persists the pending order and builds the WhatsApp link. */
export async function createOrder(input: OrderInput) {
  const db = getDb();
  const ids = [...new Set(input.items.map((i) => i.productId))];
  const rows = await db.select().from(products).where(and(inArray(products.id, ids), eq(products.isActive, true)));
  const byId = new Map(rows.map((r) => [r.id, r]));

  const items: OrderItem[] = [];
  const requested = new Map<string, number>();
  for (const line of input.items) {
    const p = byId.get(line.productId);
    if (!p) throw new ApiError(400, "One of the items in your cart is no longer available.");

    let color: string | null = null;
    let colorImage: string | undefined;
    if (p.colors.length) {
      const c = p.colors.find((x) => x.name === line.color);
      if (!c) throw new ApiError(400, `Please choose a colour for ${p.name}.`);
      color = c.name;
      colorImage = c.images[0];
    }
    let size: string | null = null;
    if (p.sizes.length) {
      if (!line.size || !p.sizes.includes(line.size)) throw new ApiError(400, `Please choose a size for ${p.name}.`);
      size = line.size;
    }

    const qty = (requested.get(p.id) ?? 0) + line.quantity;
    requested.set(p.id, qty);
    if (qty > p.stock) {
      throw new ApiError(400, p.stock === 0 ? `${p.name} is sold out.` : `Only ${p.stock} left of ${p.name}.`);
    }

    items.push({
      productId: p.id,
      productCode: p.productCode,
      name: p.name,
      color,
      size,
      quantity: line.quantity,
      unitPrice: unitPrice(p),
      imageUrl: colorImage ?? p.images[0] ?? null,
    });
  }

  const settings = await getSettings();
  const subtotal = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
  const deliveryFee = input.deliveryMethod === "delivery" ? settings.deliveryFee : 0;
  const total = subtotal + deliveryFee;

  let reference = newReference();
  for (let attempt = 0; ; attempt++) {
    try {
      await db.insert(orders).values({
        reference,
        customerName: input.customerName,
        phone: input.phone,
        deliveryMethod: input.deliveryMethod,
        address: input.deliveryMethod === "delivery" ? input.address : "",
        note: input.note,
        items,
        subtotal,
        deliveryFee,
        total,
      });
      break;
    } catch (e) {
      if (isUniqueViolation(e) && attempt < 4) {
        reference = newReference();
        continue;
      }
      throw e;
    }
  }

  const message = buildOrderMessage({
    storeName: settings.storeName,
    reference,
    customerName: input.customerName,
    phone: input.phone,
    deliveryMethod: input.deliveryMethod,
    address: input.address,
    pickupAddress: settings.pickupAddress,
    note: input.note,
    items,
    subtotal,
    deliveryFee,
    total,
  });

  return { reference, total, whatsappUrl: whatsappUrl(settings.whatsappNumber, message) };
}

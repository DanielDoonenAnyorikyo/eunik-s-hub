import type { OrderItem } from "@/types";
import { formatNaira } from "./pricing";

/** Converts a Nigerian local number (0807...) or +234 number to wa.me format (234807...). */
export function toWhatsAppNumber(raw: string) {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("0")) d = `234${d.slice(1)}`;
  return d;
}

export function whatsappUrl(number: string, message: string) {
  return `https://wa.me/${toWhatsAppNumber(number)}?text=${encodeURIComponent(message)}`;
}

export function buildOrderMessage(p: {
  storeName: string;
  reference: string;
  customerName: string;
  phone: string;
  deliveryMethod: "delivery" | "pickup";
  address: string;
  pickupAddress: string;
  note: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
}) {
  const lines: string[] = [];
  lines.push(`Hello ${p.storeName}! 👋`);
  lines.push("I would like to place an order.");
  lines.push("");
  lines.push(`*Order reference:* ${p.reference}`);
  lines.push(`*Name:* ${p.customerName}`);
  lines.push(`*Phone:* ${p.phone}`);
  lines.push(
    p.deliveryMethod === "delivery"
      ? `*Delivery address:* ${p.address}`
      : `*Pickup:* ${p.pickupAddress || "I will pick up my order (address to be confirmed)"}`,
  );
  if (p.note) lines.push(`*Note:* ${p.note}`);
  lines.push("");
  lines.push("*ITEMS*");
  p.items.forEach((it, i) => {
    const opts = [it.color && `Colour: ${it.color}`, it.size && `Size: ${it.size}`].filter(Boolean).join(" | ");
    lines.push(`${i + 1}. [${it.productCode}] ${it.name}`);
    if (opts) lines.push(`   ${opts}`);
    lines.push(`   Qty: ${it.quantity} x ${formatNaira(it.unitPrice)} = ${formatNaira(it.quantity * it.unitPrice)}`);
    if (it.imageUrl) lines.push(`   Image: ${it.imageUrl}`);
  });
  lines.push("");
  lines.push(`*Subtotal:* ${formatNaira(p.subtotal)}`);
  lines.push(`*Delivery fee:* ${p.deliveryFee === 0 ? "Free (pickup)" : formatNaira(p.deliveryFee)}`);
  lines.push(`*Total:* ${formatNaira(p.total)}`);
  lines.push("");
  lines.push("Please confirm that these items are available and send me your account details so I can make payment. Thank you! 🙏");
  return lines.join("\n");
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import { clsx } from "clsx";
import { formatNaira } from "@/lib/pricing";
import { cartKey, useCart } from "./cart-context";

type Props = { deliveryFee: number; deliveryCoverage: string; pickupAddress: string };

export default function CartView({ deliveryFee, deliveryCoverage, pickupAddress }: Props) {
  const { items, subtotal, hydrated, setQuantity, remove, clear } = useCart();
  const [method, setMethod] = useState<"delivery" | "pickup">("delivery");
  const [form, setForm] = useState({ customerName: "", phone: "", address: "", note: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ reference: string; url: string } | null>(null);

  const fee = method === "delivery" ? deliveryFee : 0;
  const total = subtotal + fee;
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          deliveryMethod: method,
          items: items.map((i) => ({ productId: i.productId, color: i.color, size: i.size, quantity: i.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.issues?.[0]?.message ?? data.error ?? "Could not place your order.");
        return;
      }
      setDone({ reference: data.reference, url: data.whatsappUrl });
      clear();
      window.location.href = data.whatsappUrl;
    } catch {
      setError("Network problem. Please check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="mx-auto mt-10 max-w-lg rounded-3xl bg-white p-8 text-center shadow-soft">
        <h2 className="text-3xl font-semibold text-aubergine-700">Your order is ready to send</h2>
        <p className="mt-2 text-sm text-aubergine-800/70">Order reference <strong>{done.reference}</strong>. If WhatsApp did not open, tap below to send your order message.</p>
        <a href={done.url} className="btn-whatsapp mt-6">Reach Out on WhatsApp</a>
        <Link href="/shop" className="mt-4 block text-sm font-medium text-petal-700 underline underline-offset-4">Continue shopping</Link>
      </div>
    );
  }

  if (!hydrated) return <p className="mt-10 text-aubergine-800/60">Loading your cart…</p>;

  if (!items.length) {
    return (
      <div className="mt-10 rounded-3xl bg-white p-10 text-center shadow-soft">
        <p className="font-display text-3xl text-aubergine-700">Your cart is empty</p>
        <p className="mt-2 text-aubergine-800/70">Find something you love and add it here.</p>
        <Link href="/shop" className="btn-primary mt-5">Browse the shop</Link>
      </div>
    );
  }

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
      <ul className="space-y-4">
        {items.map((i) => {
          const key = cartKey(i);
          return (
            <li key={key} className="flex gap-4 rounded-2xl bg-white p-3 shadow-soft sm:p-4">
              <Link href={`/product/${i.slug}`} className="h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-mist">
                {i.image && <img src={i.image} alt={i.name} className="h-full w-full object-cover" />}
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex justify-between gap-2">
                  <div className="min-w-0">
                    <Link href={`/product/${i.slug}`} className="line-clamp-2 text-sm font-medium">{i.name}</Link>
                    <p className="mt-0.5 text-xs text-aubergine-800/60">{i.productCode}{i.color ? ` · ${i.color}` : ""}{i.size ? ` · Size ${i.size}` : ""}</p>
                  </div>
                  <button onClick={() => remove(key)} aria-label={`Remove ${i.name}`} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-aubergine-800/60 hover:bg-petal-100"><Trash2 size={16} /></button>
                </div>
                <div className="mt-auto flex items-center justify-between pt-2">
                  <div className="inline-flex items-center rounded-full border border-petal-200">
                    <button onClick={() => setQuantity(key, i.quantity - 1)} aria-label="Decrease" className="flex h-9 w-9 items-center justify-center"><Minus size={14} /></button>
                    <span className="w-7 text-center text-sm font-semibold">{i.quantity}</span>
                    <button onClick={() => setQuantity(key, i.quantity + 1)} aria-label="Increase" className="flex h-9 w-9 items-center justify-center"><Plus size={14} /></button>
                  </div>
                  <p className="font-semibold text-aubergine-700">{formatNaira(i.unitPrice * i.quantity)}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <form onSubmit={submit} className="h-fit space-y-4 rounded-3xl bg-white p-5 shadow-soft sm:p-6">
        <h2 className="text-2xl font-semibold text-aubergine-700">Checkout</h2>

        <div className="grid grid-cols-2 gap-2">
          {(["delivery", "pickup"] as const).map((m) => (
            <button type="button" key={m} onClick={() => setMethod(m)} aria-pressed={method === m} className={clsx("rounded-2xl border p-3 text-left text-sm", method === m ? "border-aubergine-700 bg-petal-50" : "border-petal-200")}>
              <span className="block font-semibold">{m === "delivery" ? (deliveryCoverage ? `${deliveryCoverage} delivery` : "Delivery") : "Pickup"}</span>
              <span className="text-aubergine-800/60">{m === "delivery" ? formatNaira(deliveryFee) : "Free"}</span>
            </button>
          ))}
        </div>

        <div>
          <label className="label" htmlFor="name">Full name</label>
          <input id="name" required minLength={2} className="input" value={form.customerName} onChange={set("customerName")} autoComplete="name" />
        </div>
        <div>
          <label className="label" htmlFor="phone">Phone number</label>
          <input id="phone" required type="tel" inputMode="tel" className="input" value={form.phone} onChange={set("phone")} autoComplete="tel" />
        </div>
        {method === "delivery" ? (
          <div>
            <label className="label" htmlFor="address">Delivery address</label>
            <textarea id="address" required minLength={5} rows={3} className="input" value={form.address} onChange={set("address")} autoComplete="street-address" />
          </div>
        ) : (
          <p className="rounded-xl bg-petal-50 p-3 text-sm text-aubergine-800/80">
            {pickupAddress ? <>Pickup address: <strong>{pickupAddress}</strong></> : "We will confirm the pickup address with you on WhatsApp."}
          </p>
        )}
        <div>
          <label className="label" htmlFor="note">Note (optional)</label>
          <input id="note" className="input" value={form.note} onChange={set("note")} maxLength={500} />
        </div>

        <dl className="space-y-1.5 border-t border-petal-100 pt-4 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatNaira(subtotal)}</dd></div>
          <div className="flex justify-between"><dt>{method === "delivery" ? "Delivery fee" : "Pickup"}</dt><dd>{fee ? formatNaira(fee) : "Free"}</dd></div>
          <div className="flex justify-between pt-1 text-lg font-semibold text-aubergine-700"><dt>Total</dt><dd>{formatNaira(total)}</dd></div>
        </dl>

        {error && <p role="alert" className="text-sm font-medium text-red-600">{error}</p>}
        <button disabled={busy} className="btn-whatsapp w-full">{busy ? "Preparing your order…" : "Reach Out on WhatsApp"}</button>
        <p className="text-center text-xs text-aubergine-800/60">We will confirm availability and send our account details for payment.</p>
      </form>
    </div>
  );
}

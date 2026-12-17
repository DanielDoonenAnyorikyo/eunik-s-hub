"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { adminApi } from "@/lib/admin-client";
import { formatNaira } from "@/lib/pricing";
import { toWhatsAppNumber } from "@/lib/whatsapp";
import { ORDER_STATUSES, type OrderItem } from "@/types";

type Row = {
  id: number;
  reference: string;
  customerName: string;
  phone: string;
  deliveryMethod: string;
  address: string;
  note: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: string;
  createdAt: string;
};

export default function OrderManager({ orders }: { orders: Row[] }) {
  const router = useRouter();
  const [open, setOpen] = useState<number | null>(null);
  const [error, setError] = useState("");

  async function run(fn: () => Promise<unknown>) {
    setError("");
    try {
      await fn();
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    }
  }

  return (
    <div className="mt-6 space-y-3">
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">{error}</p>}
      {orders.map((o) => (
        <article key={o.id} className="rounded-2xl bg-white p-4 shadow-soft">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button className="text-left" onClick={() => setOpen(open === o.id ? null : o.id)} aria-expanded={open === o.id}>
              <p className="font-semibold text-aubergine-700">{o.reference}</p>
              <p className="text-sm text-aubergine-800/60">{o.customerName} · {new Date(o.createdAt).toLocaleString("en-NG")}</p>
            </button>
            <div className="flex items-center gap-3">
              <span className="font-semibold">{formatNaira(o.total)}</span>
              <select aria-label="Order status" className="input w-auto py-2 capitalize" value={o.status} onChange={(e) => run(() => adminApi(`/api/admin/orders/${o.id}`, "PATCH", { status: e.target.value }))}>
                {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          {open === o.id && (
            <div className="mt-4 space-y-4 border-t border-petal-100 pt-4 text-sm">
              <div className="grid gap-2 sm:grid-cols-2">
                <p><span className="text-aubergine-800/60">Phone:</span> {o.phone}</p>
                <p><span className="text-aubergine-800/60">Method:</span> {o.deliveryMethod === "delivery" ? "Delivery" : "Pickup"}</p>
                {o.address && <p className="sm:col-span-2"><span className="text-aubergine-800/60">Address:</span> {o.address}</p>}
                {o.note && <p className="sm:col-span-2"><span className="text-aubergine-800/60">Note:</span> {o.note}</p>}
              </div>
              <ul className="divide-y divide-petal-50">
                {o.items.map((it, idx) => (
                  <li key={idx} className="flex items-center gap-3 py-2">
                    <div className="h-14 w-11 shrink-0 overflow-hidden rounded-lg bg-mist">{it.imageUrl && <img src={it.imageUrl} alt="" className="h-full w-full object-cover" />}</div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{it.name} <span className="text-xs text-aubergine-800/50">{it.productCode}</span></p>
                      <p className="text-xs text-aubergine-800/60">{[it.color, it.size && `Size ${it.size}`].filter(Boolean).join(" · ")} · Qty {it.quantity}</p>
                    </div>
                    <p>{formatNaira(it.unitPrice * it.quantity)}</p>
                  </li>
                ))}
              </ul>
              <p className="text-right text-aubergine-800/70">Subtotal {formatNaira(o.subtotal)} · Delivery {formatNaira(o.deliveryFee)} · <strong className="text-aubergine-700">Total {formatNaira(o.total)}</strong></p>
              <div className="flex gap-4 font-medium">
                <a className="text-emerald-700 underline" target="_blank" rel="noreferrer" href={`https://wa.me/${toWhatsAppNumber(o.phone)}`}>Message customer</a>
                <button className="text-red-600 underline" onClick={() => { if (window.confirm(`Delete order ${o.reference}?`)) void run(() => adminApi(`/api/admin/orders/${o.id}`, "DELETE")); }}>Delete order</button>
              </div>
            </div>
          )}
        </article>
      ))}
      {!orders.length && <p className="rounded-2xl bg-white p-8 text-center text-sm text-aubergine-800/60 shadow-soft">No orders yet.</p>}
    </div>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { adminApi } from "@/lib/admin-client";
import type { StoreSettings } from "@/lib/settings-defaults";

export default function SettingsForm({ initial }: { initial: StoreSettings }) {
  const router = useRouter();
  const [s, setS] = useState({ ...initial, deliveryFee: String(initial.deliveryFee) });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof s) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setS((v) => ({ ...v, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      await adminApi("/api/admin/settings", "PUT", { ...s, deliveryFee: Number(s.deliveryFee) });
      setMsg({ ok: true, text: "Settings saved." });
      router.refresh();
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "Could not save settings." });
    } finally {
      setBusy(false);
    }
  }

  const field = (id: keyof typeof s, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <input id={id} className="input" value={s[id] as string} onChange={set(id)} {...props} />
    </div>
  );

  return (
    <form onSubmit={submit} className="mt-6 max-w-2xl space-y-6">
      <section className="space-y-4 rounded-2xl bg-white p-5 shadow-soft">
        <h2 className="text-2xl font-semibold text-aubergine-700">Store</h2>
        {field("storeName", "Store name", { required: true })}
        <div className="grid gap-4 sm:grid-cols-2">
          {field("email", "Email", { type: "email" })}
          {field("whatsappNumber", "WhatsApp number", { required: true, inputMode: "tel" })}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl bg-white p-5 shadow-soft">
        <h2 className="text-2xl font-semibold text-aubergine-700">Payment details</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {field("bankName", "Bank name")}
          {field("accountName", "Account name")}
          {field("accountNumber", "Account number", { inputMode: "numeric" })}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl bg-white p-5 shadow-soft">
        <h2 className="text-2xl font-semibold text-aubergine-700">Delivery and pickup</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {field("deliveryFee", "Delivery fee (₦)", { type: "number", min: 0, required: true, inputMode: "numeric" })}
          {field("deliveryCoverage", "Delivery coverage")}
        </div>
        <div>
          <label className="label" htmlFor="pickupAddress">Pickup address</label>
          <textarea id="pickupAddress" rows={2} className="input" value={s.pickupAddress} onChange={set("pickupAddress")} />
        </div>
      </section>

      <section className="space-y-4 rounded-2xl bg-white p-5 shadow-soft">
        <h2 className="text-2xl font-semibold text-aubergine-700">Announcement bar</h2>
        {field("announcement", "Announcement text")}
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={s.announcementEnabled} onChange={(e) => setS((v) => ({ ...v, announcementEnabled: e.target.checked }))} /> Show announcement at the top of the store
        </label>
      </section>

      {msg && <p role="status" className={`text-sm font-medium ${msg.ok ? "text-emerald-700" : "text-red-600"}`}>{msg.text}</p>}
      <button disabled={busy} className="btn-primary">{busy ? "Saving…" : "Save settings"}</button>
    </form>
  );
}

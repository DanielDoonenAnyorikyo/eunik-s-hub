"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { adminApi } from "@/lib/admin-client";

export default function DeleteProductButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function del() {
    if (!window.confirm(`Delete “${name}”? This also removes its images and cannot be undone.`)) return;
    setBusy(true);
    try {
      await adminApi(`/api/admin/products/${id}`, "DELETE");
      router.refresh();
    } catch (e) {
      window.alert(e instanceof Error ? e.message : "Could not delete.");
    } finally {
      setBusy(false);
    }
  }
  return <button onClick={del} disabled={busy} className="font-medium text-red-600 underline disabled:opacity-50">{busy ? "Deleting…" : "Delete"}</button>;
}

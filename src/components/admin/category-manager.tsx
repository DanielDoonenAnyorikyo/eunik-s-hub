"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { adminApi } from "@/lib/admin-client";

type Cat = { id: number; name: string; parentId: number | null; sortOrder: number };

export default function CategoryManager({ categories }: { categories: Cat[] }) {
  const router = useRouter();
  const parents = categories.filter((c) => c.parentId == null);
  const [draft, setDraft] = useState({ name: "", parentId: "", sortOrder: "0" });
  const [editing, setEditing] = useState<number | null>(null);
  const [edit, setEdit] = useState({ name: "", parentId: "", sortOrder: "0" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const payload = (d: typeof draft) => ({ name: d.name, parentId: d.parentId ? Number(d.parentId) : null, sortOrder: Number(d.sortOrder) || 0 });

  async function run(fn: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await fn();
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    void run(async () => {
      await adminApi("/api/admin/categories", "POST", payload(draft));
      setDraft({ name: "", parentId: "", sortOrder: "0" });
    });
  };

  const rows = parents.flatMap((p) => [p, ...categories.filter((c) => c.parentId === p.id)]);

  return (
    <div className="mt-6 max-w-3xl space-y-6">
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">{error}</p>}

      <form onSubmit={create} className="grid gap-3 rounded-2xl bg-white p-5 shadow-soft sm:grid-cols-[1fr_1fr_90px_auto]">
        <input required className="input" placeholder="New category name" aria-label="Category name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
        <select className="input" aria-label="Parent category" value={draft.parentId} onChange={(e) => setDraft({ ...draft, parentId: e.target.value })}>
          <option value="">Top level</option>
          {parents.map((p) => <option key={p.id} value={p.id}>Inside: {p.name}</option>)}
        </select>
        <input type="number" min={0} className="input" aria-label="Order" title="Sort order" value={draft.sortOrder} onChange={(e) => setDraft({ ...draft, sortOrder: e.target.value })} />
        <button disabled={busy} className="btn-primary">Add</button>
      </form>

      <ul className="divide-y divide-petal-100 overflow-hidden rounded-2xl bg-white shadow-soft">
        {rows.map((c) => (
          <li key={c.id} className={`p-4 ${c.parentId ? "pl-8 sm:pl-10" : ""}`}>
            {editing === c.id ? (
              <div className="grid gap-2 sm:grid-cols-[1fr_1fr_90px_auto_auto]">
                <input className="input" aria-label="Name" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
                <select className="input" aria-label="Parent" value={edit.parentId} onChange={(e) => setEdit({ ...edit, parentId: e.target.value })}>
                  <option value="">Top level</option>
                  {parents.filter((p) => p.id !== c.id).map((p) => <option key={p.id} value={p.id}>Inside: {p.name}</option>)}
                </select>
                <input type="number" min={0} className="input" aria-label="Order" value={edit.sortOrder} onChange={(e) => setEdit({ ...edit, sortOrder: e.target.value })} />
                <button disabled={busy} className="btn-primary px-4 py-2" onClick={() => run(async () => { await adminApi(`/api/admin/categories/${c.id}`, "PUT", payload(edit)); setEditing(null); })}>Save</button>
                <button className="btn-outline px-4 py-2" onClick={() => setEditing(null)}>Cancel</button>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <p className={c.parentId ? "text-sm" : "font-semibold"}>{c.parentId ? "↳ " : ""}{c.name}</p>
                <div className="flex gap-4 text-sm font-medium">
                  <button className="text-petal-700 underline" onClick={() => { setEditing(c.id); setEdit({ name: c.name, parentId: c.parentId ? String(c.parentId) : "", sortOrder: String(c.sortOrder) }); }}>Edit</button>
                  <button className="text-red-600 underline" onClick={() => { if (window.confirm(`Delete “${c.name}”? Its products become uncategorised.`)) void run(() => adminApi(`/api/admin/categories/${c.id}`, "DELETE")); }}>Delete</button>
                </div>
              </div>
            )}
          </li>
        ))}
        {!rows.length && <li className="p-8 text-center text-sm text-aubergine-800/60">No categories yet.</li>}
      </ul>
    </div>
  );
}

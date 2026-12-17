"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { adminApi } from "@/lib/admin-client";
import { formatNaira } from "@/lib/pricing";
import type { ProductColor } from "@/types";
import ImageUploader from "./image-uploader";

type Initial = {
  id: string;
  productCode: string;
  name: string;
  description: string;
  categoryId: number | null;
  originalPrice: number;
  discountPrice: number | null;
  stock: number;
  sizes: string[];
  colors: ProductColor[];
  images: string[];
  isFeatured: boolean;
  isActive: boolean;
};

const CLOTHING = ["XS", "S", "M", "L", "XL", "XXL"];
const SHOES = ["36", "37", "38", "39", "40", "41", "42", "43", "44", "45"];

export default function ProductForm({ categories, product }: { categories: { id: number; label: string }[]; product?: Initial }) {
  const router = useRouter();
  const [f, setF] = useState({
    productCode: product?.productCode ?? "",
    name: product?.name ?? "",
    description: product?.description ?? "",
    categoryId: product?.categoryId ? String(product.categoryId) : "",
    originalPrice: product ? String(product.originalPrice) : "",
    discountPrice: product?.discountPrice != null ? String(product.discountPrice) : "",
    stock: product ? String(product.stock) : "1",
    isFeatured: product?.isFeatured ?? false,
    isActive: product?.isActive ?? true,
  });
  const [sizes, setSizes] = useState<string[]>(product?.sizes ?? []);
  const [sizeInput, setSizeInput] = useState("");
  const [colors, setColors] = useState<ProductColor[]>(product?.colors ?? []);
  const [images, setImages] = useState<string[]>(product?.images ?? []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const orig = Number(f.originalPrice);
  const disc = Number(f.discountPrice);
  const pct = orig > 0 && f.discountPrice && disc < orig ? Math.round((1 - disc / orig) * 100) : 0;

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF((s) => ({ ...s, [k]: e.target.value }));
  const addSizes = (list: string[]) => setSizes((s) => [...new Set([...s, ...list.map((x) => x.trim()).filter(Boolean)])]);
  const updateColor = (i: number, patch: Partial<ProductColor>) => setColors((cs) => cs.map((c, idx) => (idx === i ? { ...c, ...patch } : c)));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const payload = {
      productCode: f.productCode.trim(),
      name: f.name,
      description: f.description,
      categoryId: f.categoryId ? Number(f.categoryId) : null,
      originalPrice: Number(f.originalPrice),
      discountPrice: f.discountPrice ? Number(f.discountPrice) : null,
      stock: Number(f.stock),
      sizes,
      colors,
      images,
      isFeatured: f.isFeatured,
      isActive: f.isActive,
    };
    try {
      if (product) await adminApi(`/api/admin/products/${product.id}`, "PUT", payload);
      else await adminApi("/api/admin/products", "POST", payload);
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the product.");
      setBusy(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  return (
    <form onSubmit={submit} className="max-w-3xl space-y-6">
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">{error}</p>}

      <section className="space-y-4 rounded-2xl bg-white p-5 shadow-soft">
        <h2 className="text-2xl font-semibold text-aubergine-700">Basics</h2>
        <div>
          <label className="label" htmlFor="name">Product name</label>
          <input id="name" required className="input" value={f.name} onChange={set("name")} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="code">Product ID</label>
            <input id="code" className="input" placeholder="Auto-generated if empty" value={f.productCode} onChange={set("productCode")} />
          </div>
          <div>
            <label className="label" htmlFor="cat">Category</label>
            <select id="cat" className="input" value={f.categoryId} onChange={set("categoryId")}>
              <option value="">Uncategorised</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="label" htmlFor="desc">Description</label>
          <textarea id="desc" rows={5} className="input" value={f.description} onChange={set("description")} />
        </div>
      </section>

      <section className="space-y-4 rounded-2xl bg-white p-5 shadow-soft">
        <h2 className="text-2xl font-semibold text-aubergine-700">Pricing and stock</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div><label className="label" htmlFor="op">Original price (₦)</label><input id="op" required type="number" min={1} inputMode="numeric" className="input" value={f.originalPrice} onChange={set("originalPrice")} /></div>
          <div><label className="label" htmlFor="dp">Discounted price (₦)</label><input id="dp" type="number" min={1} inputMode="numeric" className="input" placeholder="Optional" value={f.discountPrice} onChange={set("discountPrice")} /></div>
          <div><label className="label" htmlFor="st">Stock</label><input id="st" required type="number" min={0} inputMode="numeric" className="input" value={f.stock} onChange={set("stock")} /></div>
        </div>
        {pct > 0 && <p className="text-sm font-medium text-emerald-700">Customers see {formatNaira(disc)} with a {pct}% discount.</p>}
        <div className="flex flex-wrap gap-6 text-sm">
          <label className="flex items-center gap-2"><input type="checkbox" checked={f.isActive} onChange={(e) => setF((s) => ({ ...s, isActive: e.target.checked }))} /> Visible in store</label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={f.isFeatured} onChange={(e) => setF((s) => ({ ...s, isFeatured: e.target.checked }))} /> Featured on homepage</label>
        </div>
      </section>

      <section className="space-y-3 rounded-2xl bg-white p-5 shadow-soft">
        <h2 className="text-2xl font-semibold text-aubergine-700">Photos</h2>
        <p className="text-sm text-aubergine-800/60">General photos shown for every colour. The first photo is the main one.</p>
        <ImageUploader value={images} onChange={setImages} />
      </section>

      <section className="space-y-3 rounded-2xl bg-white p-5 shadow-soft">
        <h2 className="text-2xl font-semibold text-aubergine-700">Sizes</h2>
        <div className="flex flex-wrap gap-2">
          {sizes.map((s) => (
            <span key={s} className="inline-flex items-center gap-1 rounded-full bg-petal-100 py-1.5 pl-3 pr-1.5 text-sm">{s}<button type="button" aria-label={`Remove ${s}`} onClick={() => setSizes((x) => x.filter((v) => v !== s))} className="flex h-5 w-5 items-center justify-center rounded-full hover:bg-white">×</button></span>
          ))}
          {!sizes.length && <span className="text-sm text-aubergine-800/50">No sizes (one-size item).</span>}
        </div>
        <div className="flex gap-2">
          <input className="input" placeholder="Add size, e.g. 42 or XL (comma separated)" value={sizeInput} onChange={(e) => setSizeInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addSizes(sizeInput.split(",")); setSizeInput(""); } }} />
          <button type="button" className="btn-outline" onClick={() => { addSizes(sizeInput.split(",")); setSizeInput(""); }}>Add</button>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <button type="button" className="chip" onClick={() => addSizes(CLOTHING)}>+ Clothing XS–XXL</button>
          <button type="button" className="chip" onClick={() => addSizes(SHOES)}>+ Shoes 36–45</button>
          {sizes.length > 0 && <button type="button" className="chip" onClick={() => setSizes([])}>Clear sizes</button>}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl bg-white p-5 shadow-soft">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-aubergine-700">Colours</h2>
          <button type="button" className="btn-outline px-4 py-2" onClick={() => setColors((c) => [...c, { name: "", hex: "#e24a86", images: [] }])}><Plus size={16} /> Add colour</button>
        </div>
        {!colors.length && <p className="text-sm text-aubergine-800/50">No colour options. Add one to give each colour its own photos.</p>}
        {colors.map((c, i) => (
          <div key={i} className="space-y-3 rounded-xl border border-petal-100 p-4">
            <div className="flex items-center gap-3">
              <input type="color" aria-label="Colour swatch" value={c.hex} onChange={(e) => updateColor(i, { hex: e.target.value })} className="h-11 w-12 shrink-0 cursor-pointer rounded-lg border border-petal-200 bg-white p-1" />
              <input className="input" placeholder="Colour name, e.g. Black" value={c.name} onChange={(e) => updateColor(i, { name: e.target.value })} />
              <button type="button" aria-label="Remove colour" onClick={() => setColors((cs) => cs.filter((_, idx) => idx !== i))} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-red-600 hover:bg-red-50"><Trash2 size={18} /></button>
            </div>
            <ImageUploader value={c.images} onChange={(urls) => updateColor(i, { images: urls })} max={6} />
          </div>
        ))}
      </section>

      <div className="flex gap-3">
        <button disabled={busy} className="btn-primary">{busy ? "Saving…" : product ? "Save changes" : "Create product"}</button>
        <button type="button" onClick={() => router.push("/admin/products")} className="btn-outline">Cancel</button>
      </div>
    </form>
  );
}

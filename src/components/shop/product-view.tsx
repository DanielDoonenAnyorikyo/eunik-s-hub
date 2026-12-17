"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Check, Minus, Plus } from "lucide-react";
import { clsx } from "clsx";
import { discountPercent, formatNaira, unitPrice } from "@/lib/pricing";
import type { ProductColor } from "@/types";
import { useCart } from "./cart-context";

export type ProductViewData = {
  id: string;
  productCode: string;
  slug: string;
  name: string;
  description: string;
  originalPrice: number;
  discountPrice: number | null;
  stock: number;
  sizes: string[];
  colors: ProductColor[];
  images: string[];
  categoryName: string | null;
};

export default function ProductView({ product: p }: { product: ProductViewData }) {
  const { add } = useCart();
  const [colorIdx, setColorIdx] = useState<number | null>(p.colors.length === 1 ? 0 : null);
  const [size, setSize] = useState<string | null>(p.sizes.length === 1 ? p.sizes[0] : null);
  const [qty, setQty] = useState(1);
  const [active, setActive] = useState(0);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);

  const gallery = useMemo(() => {
    const color = colorIdx != null ? p.colors[colorIdx] : null;
    if (color?.images.length) return color.images;
    if (p.images.length) return p.images;
    return [...new Set(p.colors.flatMap((c) => c.images))];
  }, [colorIdx, p.colors, p.images]);

  const price = unitPrice(p);
  const pct = discountPercent(p);
  const soldOut = p.stock <= 0;

  function addToCart() {
    setError("");
    if (p.colors.length && colorIdx == null) return setError("Please choose a colour.");
    if (p.sizes.length && !size) return setError("Please choose a size.");
    add({
      productId: p.id,
      productCode: p.productCode,
      slug: p.slug,
      name: p.name,
      image: gallery[0] ?? null,
      unitPrice: price,
      color: colorIdx != null ? p.colors[colorIdx].name : null,
      size,
      quantity: qty,
      maxStock: p.stock,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  }

  return (
    <div className="grid gap-8 md:grid-cols-2 lg:gap-14">
      <div>
        <div className="aspect-[4/5] overflow-hidden rounded-3xl bg-mist">
          {gallery[active] ? (
            <img src={gallery[active]} alt={p.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-aubergine-800/40">No photo</div>
          )}
        </div>
        {gallery.length > 1 && (
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {gallery.map((src, i) => (
              <button key={src} onClick={() => setActive(i)} aria-label={`Photo ${i + 1}`} className={clsx("h-20 w-16 shrink-0 overflow-hidden rounded-xl border-2", i === active ? "border-aubergine-700" : "border-transparent opacity-70")}>
                <img src={src} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        {p.categoryName && <p className="text-sm text-petal-700">{p.categoryName}</p>}
        <h1 className="mt-1 text-4xl font-semibold text-aubergine-800 sm:text-5xl">{p.name}</h1>
        <p className="mt-1 text-xs text-aubergine-800/50">Product ID: {p.productCode}</p>

        <div className="mt-5 flex flex-wrap items-baseline gap-3">
          <span className="text-3xl font-semibold text-aubergine-700">{formatNaira(price)}</span>
          {pct > 0 && (
            <>
              <span className="text-lg text-aubergine-800/50 line-through">{formatNaira(p.originalPrice)}</span>
              <span className="rounded-full bg-petal-500 px-2.5 py-1 text-xs font-bold text-white">Save {pct}%</span>
            </>
          )}
        </div>
        <p className={clsx("mt-2 text-sm font-medium", soldOut ? "text-red-600" : p.stock <= 5 ? "text-petal-700" : "text-emerald-700")}>
          {soldOut ? "Sold out" : p.stock <= 5 ? `Only ${p.stock} left` : "In stock"}
        </p>

        {p.colors.length > 0 && (
          <div className="mt-6">
            <p className="label">Colour{colorIdx != null && <span className="ml-2 font-normal text-aubergine-800/60">{p.colors[colorIdx].name}</span>}</p>
            <div className="flex flex-wrap gap-2">
              {p.colors.map((c, i) => (
                <button key={c.name} onClick={() => { setColorIdx(i); setActive(0); }} aria-label={c.name} aria-pressed={colorIdx === i} className={clsx("flex h-11 items-center gap-2 rounded-full border px-3 text-sm", colorIdx === i ? "border-aubergine-700 bg-petal-50" : "border-petal-200 bg-white")}>
                  <span className="h-5 w-5 rounded-full border border-black/10" style={{ background: c.hex }} />
                  {c.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {p.sizes.length > 0 && (
          <div className="mt-5">
            <p className="label">Size</p>
            <div className="flex flex-wrap gap-2">
              {p.sizes.map((s) => (
                <button key={s} onClick={() => setSize(s)} aria-pressed={size === s} className={clsx("h-11 min-w-12 rounded-full border px-4 text-sm", size === s ? "border-aubergine-700 bg-aubergine-700 text-white" : "border-petal-200 bg-white")}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-5">
          <p className="label">Quantity</p>
          <div className="inline-flex items-center rounded-full border border-petal-200 bg-white">
            <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease" className="flex h-11 w-11 items-center justify-center"><Minus size={16} /></button>
            <span className="w-8 text-center text-sm font-semibold">{qty}</span>
            <button onClick={() => setQty((q) => Math.min(Math.max(p.stock, 1), q + 1))} aria-label="Increase" className="flex h-11 w-11 items-center justify-center"><Plus size={16} /></button>
          </div>
        </div>

        {error && <p role="alert" className="mt-4 text-sm font-medium text-red-600">{error}</p>}
        <button onClick={addToCart} disabled={soldOut} className="btn-primary mt-6 w-full sm:w-auto sm:min-w-64">
          {added ? <><Check size={18} /> Added to cart</> : soldOut ? "Sold out" : "Add to cart"}
        </button>
        {added && <Link href="/cart" className="mt-3 block text-sm font-medium text-petal-700 underline underline-offset-4">View cart and check out</Link>}

        {p.description && (
          <div className="mt-8 border-t border-petal-100 pt-6">
            <h2 className="text-2xl font-semibold text-aubergine-700">Details</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-aubergine-800/80">{p.description}</p>
          </div>
        )}
      </div>
    </div>
  );
}

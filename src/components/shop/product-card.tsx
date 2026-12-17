import Link from "next/link";
import { discountPercent, formatNaira, unitPrice } from "@/lib/pricing";
import type { Product } from "@/lib/queries";

export default function ProductCard({ product: p }: { product: Product }) {
  const image = p.images[0] ?? p.colors.find((c) => c.images[0])?.images[0];
  const pct = discountPercent(p);
  const soldOut = p.stock <= 0;
  return (
    <Link href={`/product/${p.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-mist">
        {image ? (
          <img src={image} alt={p.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-aubergine-800/40">No photo</div>
        )}
        {pct > 0 && !soldOut && <span className="absolute left-3 top-3 rounded-full bg-petal-500 px-2.5 py-1 text-xs font-bold text-white">-{pct}%</span>}
        {soldOut && <span className="absolute inset-0 flex items-center justify-center bg-white/70 text-sm font-semibold text-aubergine-700">Sold out</span>}
      </div>
      <div className="mt-3 px-1">
        <h3 className="line-clamp-2 font-sans text-sm font-medium text-aubergine-800">{p.name}</h3>
        <p className="mt-1 flex items-baseline gap-2">
          <span className="font-semibold text-aubergine-700">{formatNaira(unitPrice(p))}</span>
          {pct > 0 && <span className="text-xs text-aubergine-800/50 line-through">{formatNaira(p.originalPrice)}</span>}
        </p>
      </div>
    </Link>
  );
}

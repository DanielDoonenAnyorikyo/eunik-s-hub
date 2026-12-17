import Link from "next/link";
import ProductGrid from "@/components/shop/product-grid";
import { getCategories, getCategoryTree, safeProducts, type ProductSort } from "@/lib/queries";
import { clsx } from "clsx";

export const metadata = { title: "Shop" };

const PAGE_SIZE = 24;
const SORTS: { value: ProductSort; label: string }[] = [
  { value: "newest", label: "Newest" },
  { value: "deals", label: "Biggest discount" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

type Params = { q?: string; category?: string; sort?: string; deals?: string; page?: string };

function href(current: Params, patch: Params) {
  const merged: Record<string, string | undefined> = { ...current, ...patch };
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(merged)) if (v) qs.set(k, v);
  const s = qs.toString();
  return s ? `/shop?${s}` : "/shop";
}

export default async function ShopPage({ searchParams }: { searchParams: Promise<Params> }) {
  const sp = await searchParams;
  const q = sp.q?.trim().slice(0, 80) || undefined;
  const sort = SORTS.some((s) => s.value === sp.sort) ? (sp.sort as ProductSort) : "newest";
  const dealsOnly = sp.deals === "1";
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const current: Params = { q, category: sp.category, sort: sp.sort, deals: sp.deals };

  const [tree, all, { items, total }] = await Promise.all([
    getCategoryTree(),
    getCategories(),
    safeProducts({ q, categorySlug: sp.category, sort, dealsOnly, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE }),
  ]);
  const activeCat = all.find((c) => c.slug === sp.category);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const heading = q ? `Results for “${q}”` : dealsOnly ? "Best deals" : (activeCat?.name ?? "All products");

  return (
    <div className="container-x py-10">
      <h1 className="text-4xl font-semibold text-aubergine-700 sm:text-5xl">{heading}</h1>
      <p className="mt-1 text-sm text-aubergine-800/60">{total} {total === 1 ? "item" : "items"}</p>

      <form action="/shop" className="mt-5 flex gap-2 md:hidden">
        <input name="q" defaultValue={q} placeholder="Search products" className="input" aria-label="Search products" />
        {sp.category && <input type="hidden" name="category" value={sp.category} />}
        <button className="btn-primary px-5">Search</button>
      </form>

      <div className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
        <Link href={href(current, { category: undefined, page: undefined })} className={clsx("chip shrink-0", !sp.category && "chip-active")}>All</Link>
        {tree.flatMap((c) => [c, ...c.children]).map((c) => (
          <Link key={c.id} href={href(current, { category: c.slug, page: undefined })} className={clsx("chip shrink-0", sp.category === c.slug && "chip-active")}>
            {c.parentId ? `· ${c.name}` : c.name}
          </Link>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
        <span className="text-aubergine-800/60">Sort:</span>
        {SORTS.map((s) => (
          <Link key={s.value} href={href(current, { sort: s.value, page: undefined })} className={clsx("rounded-full px-3 py-1.5", sort === s.value ? "bg-petal-100 font-semibold text-aubergine-700" : "hover:bg-petal-50")}>{s.label}</Link>
        ))}
        <Link href={href(current, { deals: dealsOnly ? undefined : "1", page: undefined })} className={clsx("rounded-full px-3 py-1.5", dealsOnly ? "bg-petal-500 font-semibold text-white" : "hover:bg-petal-50")}>On sale</Link>
      </div>

      <div className="mt-8">
        {items.length ? (
          <ProductGrid products={items} />
        ) : (
          <div className="rounded-3xl bg-white p-10 text-center shadow-soft">
            <p className="font-display text-3xl text-aubergine-700">Nothing here yet</p>
            <p className="mt-2 text-aubergine-800/70">Try a different search or browse all products.</p>
            <Link href="/shop" className="btn-primary mt-5">Clear filters</Link>
          </div>
        )}
      </div>

      {pages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-3 text-sm">
          {page > 1 && <Link className="btn-outline" href={href(current, { page: String(page - 1) })}>Previous</Link>}
          <span className="text-aubergine-800/60">Page {page} of {pages}</span>
          {page < pages && <Link className="btn-outline" href={href(current, { page: String(page + 1) })}>Next</Link>}
        </div>
      )}
    </div>
  );
}

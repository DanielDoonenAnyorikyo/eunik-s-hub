import Link from "next/link";
import { Search } from "lucide-react";
import type { CategoryNode } from "@/types";
import CartButton from "./cart-button";
import MobileMenu from "./mobile-menu";

export default function Header({ storeName, categories }: { storeName: string; categories: CategoryNode[] }) {
  return (
    <header className="sticky top-0 z-40 border-b border-petal-100 bg-pearl/95 backdrop-blur">
      <div className="container-x flex h-16 items-center gap-2 sm:gap-4">
        <MobileMenu categories={categories} />
        <Link href="/" className="font-display text-2xl font-semibold tracking-tight text-aubergine-700 sm:text-3xl">{storeName}</Link>
        <form action="/shop" className="relative ml-auto hidden max-w-sm flex-1 md:block">
          <input name="q" placeholder="Search shoes, bags, jewelry…" className="input rounded-full py-2.5 pr-11" aria-label="Search products" />
          <button aria-label="Search" className="absolute right-4 top-1/2 -translate-y-1/2 text-aubergine-700"><Search size={18} /></button>
        </form>
        <div className="ml-auto md:ml-0"><CartButton /></div>
      </div>
      <nav className="hidden border-t border-petal-100 md:block" aria-label="Categories">
        <ul className="container-x flex items-center gap-7 py-2.5 text-sm font-medium">
          <li><Link href="/shop?sort=newest" className="hover:text-petal-600">New arrivals</Link></li>
          <li><Link href="/shop?deals=1" className="text-petal-600 hover:text-petal-700">Best deals</Link></li>
          {categories.map((c) => (
            <li key={c.id} className="group relative">
              <Link href={`/shop?category=${c.slug}`} className="py-2 hover:text-petal-600">{c.name}</Link>
              {c.children.length > 0 && (
                <ul className="invisible absolute left-0 top-full min-w-48 rounded-2xl border border-petal-100 bg-white p-2 opacity-0 shadow-soft transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
                  {c.children.map((k) => (
                    <li key={k.id}><Link href={`/shop?category=${k.slug}`} className="block rounded-xl px-3 py-2 hover:bg-petal-50">{k.name}</Link></li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

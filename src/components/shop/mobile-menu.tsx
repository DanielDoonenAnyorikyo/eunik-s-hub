"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, Search, X } from "lucide-react";
import type { CategoryNode } from "@/types";

export default function MobileMenu({ categories }: { categories: CategoryNode[] }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <div className="md:hidden">
      <button onClick={() => setOpen(true)} aria-label="Open menu" className="flex h-11 w-11 items-center justify-center rounded-full text-aubergine-700 hover:bg-petal-100">
        <Menu size={22} />
      </button>
      {open && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-pearl p-5">
          <div className="flex items-center justify-between">
            <span className="font-display text-2xl font-semibold text-aubergine-700">Menu</span>
            <button onClick={close} aria-label="Close menu" className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-petal-100"><X size={22} /></button>
          </div>
          <form action="/shop" className="relative mt-4">
            <input name="q" placeholder="Search products" className="input pr-12" />
            <button aria-label="Search" className="absolute right-3 top-1/2 -translate-y-1/2 text-aubergine-700"><Search size={18} /></button>
          </form>
          <ul className="mt-6 space-y-1 text-lg">
            <li><Link onClick={close} href="/shop?sort=newest" className="block rounded-xl px-3 py-2.5 hover:bg-petal-100">New arrivals</Link></li>
            <li><Link onClick={close} href="/shop?deals=1" className="block rounded-xl px-3 py-2.5 text-petal-600 hover:bg-petal-100">Best deals</Link></li>
            {categories.map((c) => (
              <li key={c.id}>
                <Link onClick={close} href={`/shop?category=${c.slug}`} className="block rounded-xl px-3 py-2.5 font-medium hover:bg-petal-100">{c.name}</Link>
                {c.children.length > 0 && (
                  <ul className="mb-1 ml-4 border-l border-petal-200 pl-3 text-base text-aubergine-800/80">
                    {c.children.map((k) => (
                      <li key={k.id}><Link onClick={close} href={`/shop?category=${k.slug}`} className="block rounded-lg px-3 py-2 hover:bg-petal-100">{k.name}</Link></li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCart } from "./cart-context";

export default function CartButton() {
  const { count, hydrated } = useCart();
  return (
    <Link href="/cart" aria-label={`Cart, ${count} items`} className="relative flex h-11 w-11 items-center justify-center rounded-full text-aubergine-700 hover:bg-petal-100">
      <ShoppingBag size={22} />
      {hydrated && count > 0 && (
        <span className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-petal-500 px-1 text-[11px] font-bold text-white">{count}</span>
      )}
    </Link>
  );
}

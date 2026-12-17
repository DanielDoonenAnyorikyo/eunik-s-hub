"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clsx } from "clsx";
import { adminApi } from "@/lib/admin-client";

const LINKS = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/settings", label: "Settings" },
];

export default function AdminNav({ email }: { email: string }) {
  const path = usePathname();
  const router = useRouter();

  async function logout() {
    await adminApi("/api/admin/logout", "POST").catch(() => {});
    router.replace("/admin/login");
    router.refresh();
  }

  return (
    <aside className="bg-aubergine-800 text-petal-100 md:sticky md:top-0 md:h-screen md:w-60 md:shrink-0">
      <div className="flex items-center justify-between px-4 py-3 md:block md:px-5 md:py-6">
        <p className="font-display text-2xl font-semibold text-white">Eunik&apos;s Hub💫</p>
        <button onClick={logout} className="text-xs underline md:mt-1 md:block">Sign out</button>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:block md:space-y-1 md:overflow-visible">
        {LINKS.map((l) => {
          const active = l.exact ? path === l.href : path.startsWith(l.href);
          return (
            <Link key={l.href} href={l.href} className={clsx("block whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-medium", active ? "bg-white/15 text-white" : "hover:bg-white/10")}>{l.label}</Link>
          );
        })}
        <Link href="/" target="_blank" className="block whitespace-nowrap rounded-xl px-4 py-2.5 text-sm hover:bg-white/10">View store ↗</Link>
      </nav>
      <p className="hidden truncate px-5 text-xs text-petal-200/60 md:absolute md:bottom-5 md:block md:w-60">{email}</p>
    </aside>
  );
}

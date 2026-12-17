import Link from "next/link";
import { dashboardStats, safe } from "@/lib/queries";
import { isDbConfigured, isR2Configured } from "@/lib/env";
import { formatNaira } from "@/lib/pricing";

export default async function DashboardPage() {
  const stats = await safe(() => dashboardStats(), null);
  const cards = stats
    ? [
        { label: "Products", value: stats.products, href: "/admin/products" },
        { label: "Active products", value: stats.active, href: "/admin/products" },
        { label: "Low stock (3 or fewer)", value: stats.lowStock, href: "/admin/products" },
        { label: "Pending orders", value: stats.pendingOrders, href: "/admin/orders" },
        { label: "Categories", value: stats.categories, href: "/admin/categories" },
      ]
    : [];

  return (
    <div className="space-y-8">
      <h1 className="text-4xl font-semibold text-aubergine-700">Overview</h1>

      <div className="flex flex-wrap gap-2 text-xs font-medium">
        <span className={`rounded-full px-3 py-1 ${isDbConfigured() ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-700"}`}>Database: {isDbConfigured() ? "connected" : "not configured"}</span>
        <span className={`rounded-full px-3 py-1 ${isR2Configured() ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-700"}`}>Image storage: {isR2Configured() ? "configured" : "not configured"}</span>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="rounded-2xl bg-white p-4 shadow-soft">
            <p className="text-3xl font-semibold text-aubergine-700">{c.value}</p>
            <p className="mt-1 text-xs text-aubergine-800/60">{c.label}</p>
          </Link>
        ))}
      </div>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-aubergine-700">Recent orders</h2>
          <Link href="/admin/orders" className="text-sm text-petal-700 underline">All orders</Link>
        </div>
        <div className="overflow-hidden rounded-2xl bg-white shadow-soft">
          {stats?.recent.length ? (
            <ul className="divide-y divide-petal-100">
              {stats.recent.map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-3 p-4 text-sm">
                  <div><p className="font-semibold">{o.reference}</p><p className="text-aubergine-800/60">{o.customerName}</p></div>
                  <div className="text-right"><p className="font-semibold">{formatNaira(o.total)}</p><p className="text-xs capitalize text-aubergine-800/60">{o.status}</p></div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-6 text-sm text-aubergine-800/60">No orders yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}

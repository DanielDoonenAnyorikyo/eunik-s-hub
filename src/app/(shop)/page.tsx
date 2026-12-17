import Link from "next/link";
import Section from "@/components/shop/section";
import { getCategoryTree, getSettings, safeProducts } from "@/lib/queries";

export default async function HomePage() {
  const [settings, tree, fresh, deals, featured] = await Promise.all([
    getSettings(),
    getCategoryTree(),
    safeProducts({ sort: "newest", limit: 8 }),
    safeProducts({ sort: "deals", dealsOnly: true, limit: 8 }),
    safeProducts({ featuredOnly: true, limit: 8 }),
  ]);
  const empty = !fresh.items.length;

  return (
    <>
      <section className="relative overflow-hidden bg-petal-100">
        <div aria-hidden className="absolute -right-24 -top-24 h-96 w-96 rounded-full border-[28px] border-petal-300/50" />
        <div aria-hidden className="absolute -bottom-32 right-24 h-72 w-72 rounded-full bg-champagne-300/40" />
        <div className="container-x relative grid items-center gap-8 py-16 sm:py-24 md:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="font-display text-xl italic text-petal-700">{settings.storeName}</p>
            <h1 className="mt-3 text-5xl font-semibold leading-[1.05] text-aubergine-800 sm:text-7xl">
              Dress the way<br />you feel.
            </h1>
            <p className="mt-5 max-w-md text-base text-aubergine-800/75 sm:text-lg">
              Shoes, bags, jewelry and everyday pieces you will reach for again and again. Order on WhatsApp{settings.deliveryCoverage ? `, delivered across ${settings.deliveryCoverage}` : ""}.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop?sort=newest" className="btn-primary">Shop new arrivals</Link>
              <Link href="/shop?deals=1" className="btn-outline">See best deals</Link>
            </div>
          </div>
          <ul className="grid grid-cols-2 gap-3 text-sm font-medium">
            {tree.map((c) => (
              <li key={c.id}>
                <Link href={`/shop?category=${c.slug}`} className="flex h-24 items-end rounded-2xl bg-white/80 p-4 text-aubergine-700 shadow-soft transition hover:-translate-y-0.5 hover:bg-white">{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Section title="New arrivals" href="/shop?sort=newest" products={fresh.items} />
      <Section title="Best deals" href="/shop?deals=1" products={deals.items} />
      <Section title="Featured pieces" href="/shop" products={featured.items} />

      {empty && (
        <section className="container-x mt-16 rounded-3xl bg-white p-10 text-center shadow-soft">
          <h2 className="text-3xl font-semibold text-aubergine-700">New styles are on their way</h2>
          <p className="mt-2 text-aubergine-800/70">Products will appear here as soon as they are added.</p>
        </section>
      )}
    </>
  );
}

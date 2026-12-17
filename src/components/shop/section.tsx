import Link from "next/link";
import type { Product } from "@/lib/queries";
import ProductGrid from "./product-grid";

export default function Section({ title, href, products }: { title: string; href: string; products: Product[] }) {
  if (!products.length) return null;
  return (
    <section className="container-x mt-16">
      <div className="mb-6 flex items-end justify-between">
        <h2 className="text-3xl font-semibold text-aubergine-700 sm:text-4xl">{title}</h2>
        <Link href={href} className="text-sm font-medium text-petal-600 underline-offset-4 hover:underline">View all</Link>
      </div>
      <ProductGrid products={products} />
    </section>
  );
}

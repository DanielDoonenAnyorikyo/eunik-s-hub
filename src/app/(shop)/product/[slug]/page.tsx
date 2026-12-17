import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductGrid from "@/components/shop/product-grid";
import ProductView from "@/components/shop/product-view";
import { getCategories, getProductBySlug, relatedProducts, safe } from "@/lib/queries";

type Props = { params: Promise<{ slug: string }> };

const load = (slug: string) => safe(() => getProductBySlug(slug), null);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await load((await params).slug);
  if (!p) return { title: "Product not found" };
  return {
    title: p.name,
    description: p.description.slice(0, 160) || `${p.name} at Eunik's Hub`,
    openGraph: { images: p.images[0] ? [p.images[0]] : undefined },
  };
}

export default async function ProductPage({ params }: Props) {
  const product = await load((await params).slug);
  if (!product) notFound();
  const [categories, related] = await Promise.all([getCategories(), safe(() => relatedProducts(product), [])]);
  const category = categories.find((c) => c.id === product.categoryId);

  return (
    <div className="container-x py-8 sm:py-12">
      <ProductView
        product={{
          id: product.id,
          productCode: product.productCode,
          slug: product.slug,
          name: product.name,
          description: product.description,
          originalPrice: product.originalPrice,
          discountPrice: product.discountPrice,
          stock: product.stock,
          sizes: product.sizes,
          colors: product.colors,
          images: product.images,
          categoryName: category?.name ?? null,
        }}
      />
      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="mb-6 text-3xl font-semibold text-aubergine-700">You may also like</h2>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}

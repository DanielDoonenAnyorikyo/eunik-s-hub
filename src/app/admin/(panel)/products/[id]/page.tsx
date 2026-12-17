import { notFound } from "next/navigation";
import { z } from "zod";
import ProductForm from "@/components/admin/product-form";
import { getCategoryOptions } from "@/lib/category-options";
import { getProductById, safe } from "@/lib/queries";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) notFound();
  const product = await safe(() => getProductById(id), null);
  if (!product) notFound();
  return (
    <div>
      <h1 className="mb-6 text-4xl font-semibold text-aubergine-700">Edit product</h1>
      <ProductForm
        categories={await getCategoryOptions()}
        product={{
          id: product.id,
          productCode: product.productCode,
          name: product.name,
          description: product.description,
          categoryId: product.categoryId,
          originalPrice: product.originalPrice,
          discountPrice: product.discountPrice,
          stock: product.stock,
          sizes: product.sizes,
          colors: product.colors,
          images: product.images,
          isFeatured: product.isFeatured,
          isActive: product.isActive,
        }}
      />
    </div>
  );
}

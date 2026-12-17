import ProductForm from "@/components/admin/product-form";
import { getCategoryOptions } from "@/lib/category-options";

export default async function NewProductPage() {
  return (
    <div>
      <h1 className="mb-6 text-4xl font-semibold text-aubergine-700">Add product</h1>
      <ProductForm categories={await getCategoryOptions()} />
    </div>
  );
}

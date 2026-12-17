import CategoryManager from "@/components/admin/category-manager";
import { getCategories } from "@/lib/queries";

export default async function AdminCategoriesPage() {
  const cats = await getCategories();
  return (
    <div>
      <h1 className="text-4xl font-semibold text-aubergine-700">Categories</h1>
      <p className="mt-1 text-sm text-aubergine-800/60">Top-level categories can contain sub-categories (for example Shirts › Polo).</p>
      <CategoryManager categories={cats.map((c) => ({ id: c.id, name: c.name, parentId: c.parentId, sortOrder: c.sortOrder }))} />
    </div>
  );
}

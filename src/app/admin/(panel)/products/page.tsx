import Link from "next/link";
import DeleteProductButton from "@/components/admin/delete-product-button";
import { formatNaira, unitPrice } from "@/lib/pricing";
import { getCategories, safeProducts } from "@/lib/queries";

export default async function AdminProductsPage() {
  const [{ items }, cats] = await Promise.all([safeProducts({ includeInactive: true, limit: 200 }), getCategories()]);
  const catName = new Map(cats.map((c) => [c.id, c.name]));
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-4xl font-semibold text-aubergine-700">Products</h1>
        <Link href="/admin/products/new" className="btn-primary">Add product</Link>
      </div>
      <div className="mt-6 overflow-x-auto rounded-2xl bg-white shadow-soft">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-petal-100 text-xs text-aubergine-800/60">
            <tr><th className="p-3">Product</th><th className="p-3">Category</th><th className="p-3">Price</th><th className="p-3">Stock</th><th className="p-3">Status</th><th className="p-3" /></tr>
          </thead>
          <tbody className="divide-y divide-petal-50">
            {items.map((p) => (
              <tr key={p.id}>
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-10 shrink-0 overflow-hidden rounded-lg bg-mist">{p.images[0] && <img src={p.images[0]} alt="" className="h-full w-full object-cover" />}</div>
                    <div><p className="font-medium">{p.name}</p><p className="text-xs text-aubergine-800/50">{p.productCode}</p></div>
                  </div>
                </td>
                <td className="p-3">{p.categoryId ? (catName.get(p.categoryId) ?? "-") : "-"}</td>
                <td className="p-3">{formatNaira(unitPrice(p))}{p.discountPrice != null && <span className="ml-1 text-xs text-aubergine-800/50 line-through">{formatNaira(p.originalPrice)}</span>}</td>
                <td className={`p-3 ${p.stock <= 3 ? "font-semibold text-red-600" : ""}`}>{p.stock}</td>
                <td className="p-3">{p.isActive ? "Live" : "Hidden"}{p.isFeatured ? " · Featured" : ""}</td>
                <td className="p-3 text-right"><div className="flex justify-end gap-3"><Link href={`/admin/products/${p.id}`} className="font-medium text-petal-700 underline">Edit</Link><DeleteProductButton id={p.id} name={p.name} /></div></td>
              </tr>
            ))}
            {!items.length && <tr><td colSpan={6} className="p-8 text-center text-aubergine-800/60">No products yet. Add your first product.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

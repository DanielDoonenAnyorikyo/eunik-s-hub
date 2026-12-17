import Footer from "@/components/shop/footer";
import Header from "@/components/shop/header";
import { CartProvider } from "@/components/shop/cart-context";
import { getCategoryTree, getSettings } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const [settings, categories] = await Promise.all([getSettings(), getCategoryTree()]);
  return (
    <CartProvider>
      {settings.announcementEnabled && settings.announcement && (
        <div className="bg-aubergine-700 px-4 py-2 text-center text-sm text-petal-100">{settings.announcement}</div>
      )}
      <Header storeName={settings.storeName} categories={categories} />
      <main className="min-h-[60vh]">{children}</main>
      <Footer settings={settings} categories={categories} />
    </CartProvider>
  );
}

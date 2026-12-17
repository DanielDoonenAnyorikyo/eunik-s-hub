import CartView from "@/components/shop/cart-view";
import { getSettings } from "@/lib/queries";

export const metadata = { title: "Your cart" };

export default async function CartPage() {
  const s = await getSettings();
  return (
    <div className="container-x py-10">
      <h1 className="text-4xl font-semibold text-aubergine-700 sm:text-5xl">Your cart</h1>
      <CartView deliveryFee={s.deliveryFee} deliveryCoverage={s.deliveryCoverage} pickupAddress={s.pickupAddress} />
    </div>
  );
}

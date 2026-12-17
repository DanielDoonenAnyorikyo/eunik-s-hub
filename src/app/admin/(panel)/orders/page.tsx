import OrderManager from "@/components/admin/order-manager";
import { listOrders, safe } from "@/lib/queries";

export default async function AdminOrdersPage() {
  const orders = await safe(() => listOrders(), []);
  return (
    <div>
      <h1 className="text-4xl font-semibold text-aubergine-700">Orders</h1>
      <p className="mt-1 text-sm text-aubergine-800/60">Orders are saved as pending when a customer taps “Reach Out on WhatsApp”. Update the status as you confirm and deliver.</p>
      <OrderManager
        orders={orders.map((o) => ({
          id: o.id,
          reference: o.reference,
          customerName: o.customerName,
          phone: o.phone,
          deliveryMethod: o.deliveryMethod,
          address: o.address,
          note: o.note,
          items: o.items,
          subtotal: o.subtotal,
          deliveryFee: o.deliveryFee,
          total: o.total,
          status: o.status,
          createdAt: o.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}

import Link from "next/link";
import type { StoreSettings } from "@/lib/settings-defaults";
import { whatsappUrl } from "@/lib/whatsapp";
import type { CategoryNode } from "@/types";

export default function Footer({ settings, categories }: { settings: StoreSettings; categories: CategoryNode[] }) {
  return (
    <footer className="mt-20 bg-aubergine-800 text-petal-100">
      <div className="container-x grid gap-10 py-14 md:grid-cols-3">
        <div>
          <p className="font-display text-3xl font-semibold text-white">{settings.storeName}</p>
          <p className="mt-3 max-w-xs text-sm text-petal-200/80">Pieces picked with love. Message us on WhatsApp to confirm availability and pay.</p>
        </div>
        <div>
          <p className="font-semibold text-white">Shop</p>
          <ul className="mt-3 space-y-2 text-sm">
            {categories.map((c) => (
              <li key={c.id}><Link href={`/shop?category=${c.slug}`} className="hover:text-white">{c.name}</Link></li>
            ))}
          </ul>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-white">Contact</p>
          <ul className="mt-3 space-y-2">
            <li><a className="hover:text-white" href={whatsappUrl(settings.whatsappNumber, `Hello ${settings.storeName}!`)}>WhatsApp: {settings.whatsappNumber}</a></li>
            {settings.email && <li><a className="hover:text-white" href={`mailto:${settings.email}`}>{settings.email}</a></li>}
            {settings.deliveryCoverage && <li>Delivery: {settings.deliveryCoverage}</li>}
            {settings.pickupAddress && <li>Pickup: {settings.pickupAddress}</li>}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-petal-200/70">© {new Date().getFullYear()} {settings.storeName}. All rights reserved.</div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-petal-200/70"> Designed and Developed by{" "}
                <a 
                  href="https://daniel-doonen.onrender.com/" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="font-semibold hover:text-primary transition-colors"
                  style={{ textDecoration: 'none', color: 'inherit' }}
                >
                  Neo-Tech
                </a>
      </div>
    </footer>
  );
}

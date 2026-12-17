import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, DM_Sans } from "next/font/google";
import { siteUrl } from "@/lib/env";
import "./globals.css";

const display = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600", "700"], style: ["normal", "italic"], variable: "--font-display" });
const body = DM_Sans({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: "Eunik's Hub💫 | Fashion, shoes, bags & jewelry", template: "%s | Eunik's Hub💫" },
  description: "Shoes, bags, jewelries, shirts, trousers and shorts. Order on WhatsApp with delivery in Makurdi.",
};
export const viewport: Viewport = { themeColor: "#fdf7fa", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}

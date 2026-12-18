
import type { Metadata, Viewport } from "next";
import { siteUrl } from "@/lib/env";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: "Eunik's Hub💫 | Fashion, shoes, bags & jewelry",
    template: "%s | Eunik's Hub💫",
  },
  description:
    "Shoes, bags, jewelries, shirts, trousers and shorts. Order on WhatsApp with delivery in Makurdi.",
};

export const viewport: Viewport = {
  themeColor: "#fdf7fa",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      style={
        {
          "--font-display": "Georgia",
          "--font-body": "Arial",
        } as React.CSSProperties
      }
    >
      <body>{children}</body>
    </html>
  );
}

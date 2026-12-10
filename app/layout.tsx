import type { Metadata, Viewport } from "next";
import "./globals.css";
import { CartProvider } from "@/lib/cart";
import { CustomerHeader } from "@/components/customer/header";
import { BottomNav } from "@/components/customer/bottom-nav";
import { FloatingWhatsApp } from "@/components/whatsapp-button";
import { PwaSetup } from "@/components/pwa/pwa-setup";
import { NavProgress } from "@/components/ui/nav-progress";
import { getAllSettings } from "@/lib/settings";
import { seedIfEmpty } from "@/lib/seed";

export const metadata: Metadata = {
  title: "Zupi — Free Delivery Food Ordering",
  description: "Order burgers, shawarma, fries, tea & more from Zupi. FREE DELIVERY on every order. No delivery charges, ever!",
  openGraph: { title: "Zupi — FREE DELIVERY", description: "Your favourite snacks, delivered free!", type: "website" },
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "Zupi" },
  icons: {
    icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }, { url: "/logo.svg", type: "image/svg+xml" }],
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0D0D0D",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  let announcement = "FREE DELIVERY on every order — no delivery charges, ever!";
  try { await seedIfEmpty(); const s = await getAllSettings(); announcement = s.announcement_text || announcement; } catch {}
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://images.unsplash.com" />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
      </head>
      <body>
        <NavProgress />
        <CartProvider>
          <CustomerHeader announcement={announcement} />
          <main className="min-h-screen pb-32 md:pb-12">{children}</main>
          <footer className="border-t-2 border-brand-gold/40 bg-brand-ink text-white">
            <div className="mx-auto max-w-6xl px-4 pb-28 pt-8 text-center md:pb-8">
              <p className="text-sm font-black text-brand-gold">ZUPI FAST FOOD — FREE DELIVERY ON EVERY ORDER</p>
              <p className="mt-1 text-xs text-white/70">Your favourite snacks, delivered free! No delivery charges. Ever!</p>
              <p className="mt-3 text-xs text-white/50">Cash on Delivery · No account needed · Order in seconds</p>
              <a href="/admin/login" className="mt-4 inline-block text-xs font-semibold text-white/50 underline">Admin Login</a>
            </div>
          </footer>
          <BottomNav />
          <FloatingWhatsApp />
          <PwaSetup />
        </CartProvider>
      </body>
    </html>
  );
}

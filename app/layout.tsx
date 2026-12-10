import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/lib/cart";
import { CustomerHeader } from "@/components/customer/header";
import { BottomNav } from "@/components/customer/bottom-nav";
import { FloatingWhatsApp } from "@/components/whatsapp-button";
import { getAllSettings } from "@/lib/settings";
import { seedIfEmpty } from "@/lib/seed";

export const metadata: Metadata = {
  title: "Zupi — Free Delivery Food Ordering",
  description: "Order burgers, shawarma, fries, tea & more from Zupi. FREE DELIVERY on every order. No delivery charges, ever!",
  openGraph: { title: "Zupi — FREE DELIVERY", description: "Your favourite snacks, delivered free!", type: "website" },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  let announcement = "FREE DELIVERY on every order — no delivery charges, ever!";
  try { await seedIfEmpty(); const s = await getAllSettings(); announcement = s.announcement_text || announcement; } catch {}
  return (
    <html lang="en">
      <body>
        <CartProvider>
          <CustomerHeader announcement={announcement} />
          <main className="min-h-screen pb-24 md:pb-10">{children}</main>
          <footer className="border-t border-gray-100 bg-white">
            <div className="mx-auto max-w-6xl px-4 py-8 text-center">
              <p className="text-sm font-black text-brand-ink">Zupi — FREE DELIVERY ON EVERY ORDER</p>
              <p className="mt-1 text-xs text-gray-500">Your favourite snacks, delivered free! No delivery charges. Ever!</p>
              <p className="mt-3 text-xs text-gray-400">Cash on Delivery · No account needed · Order in seconds</p>
              <a href="/admin/login" className="mt-4 inline-block text-xs font-semibold text-gray-400 underline">Admin Login</a>
            </div>
          </footer>
          <BottomNav />
          <FloatingWhatsApp />
        </CartProvider>
      </body>
    </html>
  );
}

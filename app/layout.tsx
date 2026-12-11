import type { Metadata, Viewport } from "next";
import "./globals.css";
import { CartProvider } from "@/lib/cart";
import { CustomerHeader } from "@/components/customer/header";
import { BottomNav } from "@/components/customer/bottom-nav";
import { FloatingWhatsApp } from "@/components/whatsapp-button";
import { PwaSetup } from "@/components/pwa/pwa-setup";
import { NavProgress } from "@/components/ui/nav-progress";
import { seedIfEmpty } from "@/lib/seed";
import { JsonLd, SITE_URL, BUSINESS } from "@/components/seo/json-ld";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Zupi Fast Food — Free Delivery in Rawalpindi | Satellite Town",
    template: "%s | Zupi Fast Food Rawalpindi",
  },
  description:
    "Order burgers, shawarma, finger fries, tea & snacks from Zupi in Satellite Town, Rawalpindi. FREE delivery on every order, cash on delivery, no signup. Order online in seconds.",
  keywords: [
    "fast food Rawalpindi",
    "food delivery Rawalpindi",
    "burger delivery Satellite Town Rawalpindi",
    "shawarma Rawalpindi",
    "free delivery food Rawalpindi",
    "online food order Rawalpindi",
    "finger fries Rawalpindi",
    "Zupi fast food",
    "Satellite Town food delivery",
    "cash on delivery food Rawalpindi",
  ],
  openGraph: {
    type: "website",
    locale: "en_PK",
    siteName: "Zupi Fast Food",
    title: "Zupi Fast Food — Free Delivery in Rawalpindi",
    description: "Burgers, shawarma, fries & more with FREE delivery in Satellite Town, Rawalpindi.",
    url: "/",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Zupi Fast Food — Free Delivery in Rawalpindi" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Zupi Fast Food — Free Delivery in Rawalpindi",
    description: "Burgers, shawarma, fries & more with FREE delivery in Satellite Town, Rawalpindi.",
    images: ["/og-image.jpg"],
  },
  robots: { index: true, follow: true },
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
  try { await seedIfEmpty(); } catch {}
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://images.unsplash.com" />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
      </head>
      <body>
        <NavProgress />
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Organization",
            "@id": `${SITE_URL}/#organization`,
            name: BUSINESS.name,
            url: SITE_URL,
            logo: `${SITE_URL}/zupi-logo.jpeg`,
            image: `${SITE_URL}/og-image.jpg`,
            telephone: BUSINESS.phone,
            address: {
              "@type": "PostalAddress",
              streetAddress: BUSINESS.street,
              addressLocality: BUSINESS.city,
              addressRegion: BUSINESS.region,
              postalCode: BUSINESS.postalCode,
              addressCountry: BUSINESS.country,
            },
            contactPoint: {
              "@type": "ContactPoint",
              telephone: BUSINESS.phone,
              contactType: "customer service",
              areaServed: "PK",
              availableLanguage: ["en", "ur"],
            },
          }}
        />
        <CartProvider>
          <CustomerHeader />
          <main className="min-h-screen pb-32 md:pb-12">{children}</main>
          <footer className="border-t-2 border-brand-gold/40 bg-brand-ink text-white">
            <div className="mx-auto max-w-6xl px-4 pb-28 pt-8 text-center md:pb-8">
              <p className="text-sm font-black text-brand-gold">ZUPI FAST FOOD — FREE DELIVERY ON EVERY ORDER</p>
              <p className="mt-1 text-xs text-white/70">Your favourite snacks, delivered free! No delivery charges. Ever!</p>
              <p className="mt-3 text-xs text-white/50">Cash on Delivery · No account needed · Order in seconds</p>
              <p className="mt-2 text-xs font-semibold text-white/70">Satellite Town, Rawalpindi · {BUSINESS.phoneLocal} · Free Delivery Always</p>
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

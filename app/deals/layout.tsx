import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Deals & Combos — Save on Every Order",
  description:
    "Zupi combo deals in Rawalpindi — burger combos, shawarma deals, fries + drink offers and tea snacks. Free delivery on every deal, cash on delivery.",
  alternates: { canonical: "/deals" },
  openGraph: {
    type: "website",
    title: "Zupi Deals & Combos — Save on Every Order",
    description: "Combo deals on burgers, shawarma, fries and tea with free delivery in Rawalpindi.",
    url: "/deals",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
  },
};

export default function DealsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="mx-auto max-w-2xl px-4 pt-4">
        <p className="text-sm leading-relaxed text-gray-600">
          Save more with Zupi combos in <strong>Satellite Town, Rawalpindi</strong> — meal deals on
          burgers, shawarma, fries and tea, each with free delivery and cash on delivery.
        </p>
      </div>
      {children}
    </>
  );
}

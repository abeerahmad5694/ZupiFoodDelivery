"use client";
import { useEffect, useState } from "react";
import { Tag, ShoppingCart, Check } from "lucide-react";
import { ZupiLoader } from "@/components/ui/spinner";
import { formatPKR , imgSrc } from "@/lib/utils";
import { useCart } from "@/lib/cart";
import { WhatsAppButton } from "@/components/whatsapp-button";

export default function DealsPage() {
  const [deals, setDeals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { add } = useCart();
  const [addedId, setAddedId] = useState<number | null>(null);
  useEffect(() => { fetch("/api/menu").then(r => r.json()).then(d => { setDeals(d.deals.filter((x: any) => x.isActive === 1)); setLoading(false); }); }, []);
  if (loading) return <ZupiLoader label="Loading deals…" />;
  return (
    <div className="mx-auto max-w-6xl px-4 pt-4">
      <h1 className="flex items-center gap-2 text-2xl font-black text-brand-ink"><Tag className="h-6 w-6 text-brand-red" /> Deals & Combos</h1>
      <p className="text-sm font-bold text-green-600">FREE DELIVERY ON EVERY ORDER</p>
      {deals.length === 0 ? (
        <div className="mt-6 rounded-3xl bg-white p-8 text-center shadow-sm"><p className="font-bold">No deals right now. Check back soon!</p></div>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {deals.map(d => {
            const savings = d.originalPricePaisa ? d.originalPricePaisa - d.dealPricePaisa : 0;
            return (
              <div key={d.id} className="overflow-hidden rounded-3xl bg-white shadow-sm border border-gray-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imgSrc(d.imageUrl, 700)} alt={d.name} className="h-44 w-full object-cover" loading="lazy" decoding="async" />
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-black text-brand-ink">{d.name}</h2>
                    {savings > 0 && <span className="shrink-0 rounded-full bg-green-600 px-2 py-1 text-[11px] font-bold text-white">SAVE {formatPKR(savings)}</span>}
                  </div>
                  <p className="mt-1 text-sm text-gray-500">{d.description}</p>
                  <ul className="mt-2 space-y-1">
                    {d.items.map((it: any) => <li key={it.id} className="text-xs text-gray-600">• {it.quantity} × {it.name}</li>)}
                  </ul>
                  <div className="mt-3 flex items-center justify-between">
                    <div>
                      <span className="text-xl font-black text-brand-red">{formatPKR(d.dealPricePaisa)}</span>
                      {d.originalPricePaisa && <span className="ml-2 text-sm text-gray-400 line-through">{formatPKR(d.originalPricePaisa)}</span>}
                    </div>
                    <span className="text-[11px] font-bold text-green-600">FREE DELIVERY</span>
                  </div>
                  <button
                    onClick={() => {
                      if (addedId === d.id) return;
                      add({ productId: null, dealId: d.id, name: d.name, image: d.imageUrl, sizeName: "Deal", extras: [], unitPricePaisa: d.dealPricePaisa, quantity: 1 });
                      setAddedId(d.id);
                      setTimeout(() => setAddedId(null), 1100);
                    }}
                    className={`mt-3 flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-bold text-white active:scale-95 ${addedId === d.id ? "bg-green-500" : "bg-brand-red"}`}
                  >
                    {addedId === d.id ? <><Check className="h-4 w-4" /> Added to Cart!</> : <><ShoppingCart className="h-4 w-4" /> Add Deal to Cart</>}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
      <div className="mt-6 text-center"><WhatsAppButton label="Contact Us on WhatsApp" message="Assalam-o-Alaikum Zupi! I have a question about a deal." /></div>
    </div>
  );
}

"use client";
import { useState } from "react";
import { Minus, Plus, ShoppingCart, Check } from "lucide-react";
import { formatPKR , imgSrc } from "@/lib/utils";
import { useCart } from "@/lib/cart";
import { useRouter } from "next/navigation";

export type DetailData = {
  id: number; name: string; slug: string; description: string | null; imageUrl: string | null;
  basePricePaisa: number; promoPricePaisa: number | null;
  sizes: { id: number; name: string; pricePaisa: number }[];
  addons: { id: number; name: string; pricePaisa: number }[];
};

export function ProductDetail({ product }: { product: DetailData }) {
  const { add } = useCart();
  const router = useRouter();
  const [sizeId, setSizeId] = useState<number | null>(product.sizes[0]?.id ?? null);
  const [selectedAddons, setSelectedAddons] = useState<number[]>([]);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const base = product.sizes.length ? (product.sizes.find(s => s.id === sizeId)?.pricePaisa ?? product.basePricePaisa) : (product.promoPricePaisa || product.basePricePaisa);
  const extras = product.addons.filter(a => selectedAddons.includes(a.id));
  const unit = base + extras.reduce((a, e) => a + e.pricePaisa, 0);
  const sizeName = product.sizes.find(s => s.id === sizeId)?.name || "";

  const handleAdd = () => {
    add({ productId: product.id, dealId: null, name: product.name, image: product.imageUrl || "", sizeName, extras: extras.map(e => ({ name: e.name, pricePaisa: e.pricePaisa })), unitPricePaisa: unit, quantity: qty });
    setAdded(true);
    setTimeout(() => router.push("/cart"), 600);
  };
  return (
    <div className="mx-auto max-w-3xl px-4 pb-48 pt-4 md:pb-10">
      <div className="overflow-hidden rounded-3xl bg-white shadow-sm border border-gray-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imgSrc(product.imageUrl, 900)} fetchPriority="high" decoding="async" alt={product.name} className="aspect-[16/9] w-full object-cover" />
        <div className="p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-black text-brand-ink">{product.name}</h1>
              <p className="mt-1 text-sm text-gray-500">{product.description}</p>
            </div>
            <span className="shrink-0 rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-700">FREE DELIVERY</span>
          </div>

          {product.sizes.length > 0 && (
            <div className="mt-6">
              <h2 className="text-sm font-bold uppercase tracking-wide text-gray-500">Choose Size</h2>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {product.sizes.map(s => (
                  <button key={s.id} onClick={() => setSizeId(s.id)} className={`rounded-2xl border-2 px-4 py-3 text-left transition ${sizeId === s.id ? "border-brand-red bg-red-50" : "border-gray-100 bg-white"}`}>
                    <span className="block text-sm font-bold">{s.name}</span>
                    <span className="block text-sm font-black text-brand-red">{formatPKR(s.pricePaisa)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.addons.length > 0 && (
            <div className="mt-6">
              <h2 className="text-sm font-bold uppercase tracking-wide text-gray-500">Add Extras</h2>
              <div className="mt-2 space-y-2">
                {product.addons.map(a => {
                  const on = selectedAddons.includes(a.id);
                  return (
                    <button key={a.id} onClick={() => setSelectedAddons(prev => on ? prev.filter(x => x !== a.id) : [...prev, a.id])} className={`flex w-full items-center justify-between rounded-2xl border-2 px-4 py-3 transition ${on ? "border-brand-red bg-red-50" : "border-gray-100"}`}>
                      <span className="flex items-center gap-2 text-sm font-semibold"><span className={`flex h-5 w-5 items-center justify-center rounded-md border-2 ${on ? "border-brand-red bg-brand-red text-white" : "border-gray-300"}`}>{on && <Check className="h-3.5 w-3.5" />}</span>{a.name}</span>
                      <span className="text-sm font-bold text-gray-600">+ {formatPKR(a.pricePaisa)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-6 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wide text-gray-500">Quantity</h2>
            <div className="flex items-center gap-3 rounded-full border border-gray-200 px-2 py-1">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-gray-100" aria-label="Decrease quantity"><Minus className="h-5 w-5" /></button>
              <span className="w-8 text-center font-black">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-gray-100" aria-label="Increase quantity"><Plus className="h-5 w-5" /></button>
            </div>
          </div>
        </div>
      </div>
      <div className="fixed bottom-16 left-0 right-0 z-40 border-t border-gray-100 bg-white/95 shadow-[0_-8px_24px_rgba(0,0,0,0.08)] backdrop-blur p-4 md:static md:mt-4 md:rounded-3xl md:border md:p-5 md:shadow-none">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
          <div>
            <p className="text-xs text-gray-500">Total</p>
            <p className="text-xl font-black text-brand-ink">{formatPKR(unit * qty)}</p>
            <p className="text-[11px] font-bold text-green-600">+ FREE DELIVERY</p>
          </div>
          <button onClick={handleAdd} className="flex flex-1 items-center justify-center gap-2 rounded-full bg-brand-red px-6 py-4 text-sm font-bold text-white shadow-lg shadow-red-200 transition active:scale-95 md:flex-none md:px-10">
            <ShoppingCart className="h-5 w-5" /> {added ? "Added ✓" : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}

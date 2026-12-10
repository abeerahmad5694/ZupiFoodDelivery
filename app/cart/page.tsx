"use client";
import Link from "next/link";
import { Minus, Plus, Trash2, ShoppingCart, ArrowRight } from "lucide-react";
import { useCart } from "@/lib/cart";
import { formatPKR } from "@/lib/utils";
import { WhatsAppButton } from "@/components/whatsapp-button";

export default function CartPage() {
  const { items, updateQty, remove, subtotalPaisa, count } = useCart();
  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 pt-10 text-center">
        <div className="rounded-3xl bg-white p-10 shadow-sm">
          <ShoppingCart className="mx-auto h-14 w-14 text-gray-300" />
          <h1 className="mt-4 text-xl font-black text-brand-ink">Your cart is empty</h1>
          <p className="mt-1 text-sm text-gray-500">Add something delicious — delivery is FREE!</p>
          <Link href="/menu" className="mt-5 inline-block rounded-full bg-brand-red px-6 py-3 text-sm font-bold text-white">Browse Menu</Link>
        </div>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-2xl px-4 pt-4">
      <h1 className="text-2xl font-black text-brand-ink">Your Cart</h1>
      <p className="text-sm font-bold text-green-600">FREE DELIVERY ON EVERY ORDER</p>
      <div className="mt-4 space-y-3">
        {items.map(it => (
          <div key={it.key} className="flex gap-3 rounded-3xl bg-white p-3 shadow-sm border border-gray-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={it.image || "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&q=80"} alt={it.name} className="h-20 w-20 shrink-0 rounded-2xl object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold text-brand-ink">{it.name}</p>
              {it.sizeName && <p className="text-xs text-gray-500">Size: {it.sizeName}</p>}
              {it.extras.length > 0 && <p className="text-xs text-gray-500">+ {it.extras.map(e => e.name).join(", ")}</p>}
              <p className="mt-1 text-sm font-black text-brand-red">{formatPKR(it.unitPricePaisa * it.quantity)}</p>
              <div className="mt-2 flex items-center gap-2">
                <div className="flex items-center gap-1 rounded-full border border-gray-200 px-1 py-0.5">
                  <button onClick={() => updateQty(it.key, it.quantity - 1)} className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-gray-100" aria-label="Decrease"><Minus className="h-4 w-4" /></button>
                  <span className="w-6 text-center text-sm font-bold">{it.quantity}</span>
                  <button onClick={() => updateQty(it.key, it.quantity + 1)} className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-gray-100" aria-label="Increase"><Plus className="h-4 w-4" /></button>
                </div>
                <button onClick={() => remove(it.key)} className="flex items-center gap-1 text-xs font-semibold text-red-500"><Trash2 className="h-4 w-4" /> Remove</button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 rounded-3xl bg-white p-5 shadow-sm border border-gray-100">
        <div className="flex justify-between text-sm"><span className="text-gray-500">Subtotal ({count} items)</span><span className="font-bold">{formatPKR(subtotalPaisa)}</span></div>
        <div className="mt-1 flex justify-between text-sm"><span className="text-gray-500">Delivery</span><span className="font-black text-green-600">FREE</span></div>
        <div className="mt-2 border-t border-dashed border-gray-200 pt-2 flex justify-between"><span className="font-bold">Total</span><span className="text-lg font-black text-brand-ink">{formatPKR(subtotalPaisa)}</span></div>
        <Link href="/checkout" className="mt-4 flex items-center justify-center gap-2 rounded-full bg-brand-red py-4 text-sm font-bold text-white shadow-lg shadow-red-200 active:scale-95">Checkout <ArrowRight className="h-5 w-5" /></Link>
        <p className="mt-3 text-center text-xs text-gray-400">Cash on Delivery · No account needed</p>
        <div className="mt-3 text-center"><WhatsAppButton label="Contact Us on WhatsApp" message="Assalam-o-Alaikum Zupi! I need help with my cart." className="w-full" /></div>
      </div>
    </div>
  );
}

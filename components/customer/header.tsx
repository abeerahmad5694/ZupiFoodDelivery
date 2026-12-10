"use client";
import Link from "next/link";
import { ShoppingCart, Search, MapPin } from "lucide-react";
import { useCart } from "@/lib/cart";
import { ZupiLogo } from "@/components/logo";

export function CustomerHeader({ announcement }: { announcement?: string }) {
  const { count } = useCart();
  return (
    <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur">
      {announcement && (
        <div className="bg-brand-red px-4 py-2 text-center text-[11px] font-bold tracking-wide text-white md:text-xs">
          🚚 {announcement}
        </div>
      )}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" aria-label="Zupi home"><ZupiLogo /></Link>
        <div className="hidden items-center gap-2 rounded-full bg-green-50 px-3 py-1.5 text-xs font-bold text-green-700 md:flex">
          <MapPin className="h-4 w-4" /> Free Delivery Always
        </div>
        <div className="flex items-center gap-2">
          <Link href="/menu" className="hidden rounded-full px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100 md:block">Menu</Link>
          <Link href="/deals" className="hidden rounded-full px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100 md:block">Deals</Link>
          <Link href="/track" className="hidden rounded-full px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100 md:block">Track Order</Link>
          <Link href="/cart" className="relative flex items-center gap-2 rounded-full bg-brand-red px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-red-200 transition active:scale-95" aria-label="Cart">
            <ShoppingCart className="h-5 w-5" />
            <span className="hidden sm:inline">Cart</span>
            {count > 0 && <span className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-brand-ink px-1 text-xs font-black text-white">{count}</span>}
          </Link>
        </div>
      </div>
    </header>
  );
}

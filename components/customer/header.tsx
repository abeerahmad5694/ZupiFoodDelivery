"use client";
import Link from "next/link";
import { ShoppingCart, MapPin } from "lucide-react";
import { useCart } from "@/lib/cart";
import { ZupiLogo } from "@/components/logo";

export function CustomerHeader({ announcement }: { announcement?: string }) {
  const { count } = useCart();
  return (
    <header className="sticky top-0 z-40 border-b-2 border-brand-gold/60 bg-brand-ink">
      {announcement && (
        <div className="bg-gradient-to-r from-brand-darkred via-brand-red to-brand-flame px-4 py-2 text-center text-[11px] font-black tracking-wide text-white md:text-xs">
          🚚 {announcement}
        </div>
      )}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" aria-label="Zupi home"><ZupiLogo /></Link>
        <div className="hidden items-center gap-1.5 rounded-full border border-brand-gold/50 bg-brand-gold/15 px-3 py-1.5 text-xs font-black text-brand-gold md:flex">
          <MapPin className="h-4 w-4" /> FREE DELIVERY ALWAYS
        </div>
        <div className="flex items-center gap-2">
          <Link href="/menu" className="hidden rounded-full px-3 py-2 text-sm font-semibold text-white/85 hover:bg-white/10 md:block">Menu</Link>
          <Link href="/deals" className="hidden rounded-full px-3 py-2 text-sm font-semibold text-white/85 hover:bg-white/10 md:block">Deals</Link>
          <Link href="/track" className="hidden rounded-full px-3 py-2 text-sm font-semibold text-white/85 hover:bg-white/10 md:block">Track Order</Link>
          <Link href="/cart" className="relative flex items-center gap-2 rounded-full bg-gradient-to-r from-brand-red to-brand-flame px-4 py-2.5 text-sm font-black text-white shadow-lg shadow-red-900/40 ring-1 ring-brand-gold/40 transition active:scale-95" aria-label="Cart">
            <ShoppingCart className="h-5 w-5" />
            <span className="hidden sm:inline">Cart</span>
            {count > 0 && <span className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-brand-gold px-1 text-xs font-black text-brand-ink">{count}</span>}
          </Link>
        </div>
      </div>
    </header>
  );
}

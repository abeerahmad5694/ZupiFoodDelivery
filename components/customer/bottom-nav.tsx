"use client";
import Link from "next/link";
import { Home, LayoutGrid, Tag, ShoppingCart, PackageSearch } from "lucide-react";
import { useCart } from "@/lib/cart";
import { usePathname } from "next/navigation";

export function BottomNav() {
  const { count } = useCart();
  const path = usePathname();
  const items = [
    { href: "/", label: "Home", icon: Home, active: path === "/" },
    { href: "/menu", label: "Menu", icon: LayoutGrid, active: path.startsWith("/menu") || path.startsWith("/category") || path.startsWith("/product") },
    { href: "/deals", label: "Deals", icon: Tag, active: path.startsWith("/deals") },
    { href: "/cart", label: "Cart", icon: ShoppingCart, active: path.startsWith("/cart") || path.startsWith("/checkout"), badge: count },
    { href: "/track", label: "Track", icon: PackageSearch, active: path.startsWith("/track") || path.startsWith("/orders") },
  ];
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t-2 border-brand-gold/40 bg-brand-ink/95 backdrop-blur md:hidden" aria-label="Mobile navigation">
      <div className="grid grid-cols-5">
        {items.map((it) => (
          <Link key={it.href} href={it.href} className={`relative flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold ${it.active ? "text-brand-gold" : "text-white/60"}`}>
            <it.icon className="h-6 w-6" />
            {it.label}
            {it.badge ? <span className="absolute right-4 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-gold px-1 text-[10px] font-black text-brand-ink">{it.badge}</span> : null}
          </Link>
        ))}
      </div>
    </nav>
  );
}

"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, ShoppingBag, UtensilsCrossed, LayoutGrid, Tag, Users, BarChart3, Palette, Clock, Settings, QrCode, LogOut, Store } from "lucide-react";
import { ZupiLogo } from "@/components/logo";
import { InstallAdminApp } from "@/components/admin/install-admin-app";

const LINKS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/menu", label: "Menu / Products", icon: UtensilsCrossed },
  { href: "/admin/categories", label: "Categories", icon: LayoutGrid },
  { href: "/admin/deals", label: "Deals", icon: Tag },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/reports", label: "Reports", icon: BarChart3 },
  { href: "/admin/design", label: "Homepage Design", icon: Palette },
  { href: "/admin/schedule", label: "Schedule", icon: Clock },
  { href: "/admin/settings", label: "Settings", icon: Settings },
  { href: "/admin/qr-code", label: "QR Code", icon: QrCode },
];

export function AdminSidebar({ pending }: { pending?: number }) {
  const path = usePathname();
  const router = useRouter();
  const logout = async () => { await fetch("/api/auth/logout", { method: "POST" }); router.push("/admin/login"); router.refresh(); };
  return (
    <div className="flex h-full flex-col">
      <div className="p-4 border-b border-gray-100"><ZupiLogo size={36} /></div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {LINKS.map(l => {
          const active = l.exact ? path === l.href : path.startsWith(l.href);
          return (
            <Link key={l.href} href={l.href} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${active ? "bg-brand-red text-white shadow-md shadow-red-200" : "text-gray-600 hover:bg-gray-100"}`}>
              <l.icon className="h-5 w-5" /> {l.label}
              {l.href === "/admin/orders" && pending ? <span className="ml-auto rounded-full bg-brand-ink px-2 py-0.5 text-[11px] font-black text-white">{pending}</span> : null}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-gray-100 p-3">
        <InstallAdminApp />
        <Link href="/" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-100"><Store className="h-5 w-5" /> View Store</Link>
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-red-500 hover:bg-red-50"><LogOut className="h-5 w-5" /> Logout</button>
      </div>
    </div>
  );
}

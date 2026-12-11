import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { InstallAdminApp } from "@/components/admin/install-admin-app";
import { requireAdmin } from "@/lib/auth";
import { seedIfEmpty } from "@/lib/seed";
import { AdminSidebar } from "@/components/admin/sidebar";
import { OrderPoller } from "@/components/admin/order-poller";
import { PasswordGate } from "@/components/admin/password-gate";

export const dynamic = "force-dynamic";

// Installable as a standalone "Zupi Admin" app (own icon, opens /admin).
export const metadata: Metadata = {
  manifest: "/admin-manifest.webmanifest",
  title: { absolute: "Zupi Admin" },
};

export default async function AdminProtectedLayout({ children }: { children: React.ReactNode }) {
  await seedIfEmpty();
  const admin = await requireAdmin();
  if (!admin) redirect("/admin/login");
  const mustChange = admin.mustChangePassword === 1;
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="sticky top-0 z-40 border-b border-gray-100 bg-white md:hidden">
        <div className="flex items-center justify-between px-4 py-2">
          <span className="font-black text-brand-ink">Zupi Admin</span>
          <div className="flex items-center gap-2">
            <InstallAdminApp compact />
            <a href="/admin/orders" className="rounded-full bg-brand-red px-3 py-1.5 text-xs font-bold text-white">Orders</a>
          </div>
        </div>
        <div className="no-scrollbar flex gap-1 overflow-x-auto px-2 pb-2">
          {[
            ["Dashboard", "/admin"], ["Orders", "/admin/orders"], ["Menu", "/admin/menu"], ["Categories", "/admin/categories"],
            ["Deals", "/admin/deals"], ["Customers", "/admin/customers"], ["Reports", "/admin/reports"], ["Design", "/admin/design"],
            ["Schedule", "/admin/schedule"], ["Settings", "/admin/settings"], ["QR", "/admin/qr-code"],
          ].map(([label, href]) => (
            <a key={href} href={href} className="shrink-0 rounded-full bg-gray-100 px-3 py-1.5 text-xs font-bold text-gray-700">{label}</a>
          ))}
        </div>
      </div>
      <div className="hidden md:fixed md:inset-y-0 md:left-0 md:block md:w-64 md:border-r md:border-gray-100 md:bg-white">
        <AdminSidebar />
      </div>
      <div className="md:pl-64">
        <OrderPoller>
          <PasswordGate mustChange={mustChange}>{children}</PasswordGate>
        </OrderPoller>
      </div>
    </div>
  );
}

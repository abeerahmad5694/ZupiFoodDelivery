"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingBag, Banknote, Clock, ChefHat, CheckCircle2, XCircle, Loader2, TrendingUp } from "lucide-react";
import { formatPKR, statusLabel } from "@/lib/utils";

export default function AdminDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const load = () => fetch("/api/admin/dashboard").then(r => r.json()).then(d => { setData(d); setLoading(false); });
  useEffect(() => { load(); const t = setInterval(load, 5000); return () => clearInterval(t); }, []);
  if (loading || !data) return <div className="flex justify-center pt-20"><Loader2 className="h-8 w-8 animate-spin text-brand-red" /></div>;
  const s = data.stats;
  const cards = [
    { label: "Today's Orders", value: s.todayOrders, icon: ShoppingBag, color: "bg-red-50 text-brand-red" },
    { label: "Sales Today", value: formatPKR(s.salesToday), icon: Banknote, color: "bg-green-50 text-green-600" },
    { label: "Pending", value: s.pending, icon: Clock, color: "bg-amber-50 text-amber-600" },
    { label: "Preparing", value: s.preparing, icon: ChefHat, color: "bg-blue-50 text-blue-600" },
    { label: "Completed", value: s.completed, icon: CheckCircle2, color: "bg-green-50 text-green-600" },
    { label: "Cancelled", value: s.cancelled, icon: XCircle, color: "bg-gray-100 text-gray-500" },
  ];
  return (
    <div className="mx-auto max-w-5xl p-4 md:p-6">
      <h1 className="text-2xl font-black text-brand-ink">Dashboard</h1>
      <p className="text-sm text-gray-500">Live overview — auto-refreshes every 5 seconds.</p>
      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
        {cards.map(c => (
          <div key={c.label} className="rounded-3xl bg-white p-4 shadow-sm border border-gray-100">
            <span className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl ${c.color}`}><c.icon className="h-5 w-5" /></span>
            <p className="mt-2 text-2xl font-black text-brand-ink">{c.value}</p>
            <p className="text-xs font-semibold text-gray-500">{c.label}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl bg-white p-5 shadow-sm border border-gray-100">
          <h2 className="flex items-center gap-2 font-black text-brand-ink"><TrendingUp className="h-5 w-5 text-brand-red" /> Best Sellers</h2>
          <div className="mt-3 space-y-2">
            {data.best.length === 0 && <p className="text-sm text-gray-400">No sales yet.</p>}
            {data.best.map((b: any, i: number) => (
              <div key={i} className="flex justify-between text-sm"><span>{b.name}</span><span className="font-bold">{b.qty} sold · {formatPKR(b.revenue)}</span></div>
            ))}
          </div>
        </div>
        <div className="rounded-3xl bg-white p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between"><h2 className="font-black text-brand-ink">Recent Orders</h2><Link href="/admin/orders" className="text-xs font-bold text-brand-red">View all</Link></div>
          <div className="mt-3 space-y-2">
            {data.recent.length === 0 && <p className="text-sm text-gray-400">No orders yet.</p>}
            {data.recent.map((o: any) => (
              <div key={o.id} className="flex justify-between text-sm"><span className="font-semibold">{o.orderNumber}</span><span className="text-gray-500">{statusLabel(o.status)} · {formatPKR(o.totalPaisa)}</span></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

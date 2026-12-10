"use client";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { formatPKR } from "@/lib/utils";

export default function AdminCustomersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { fetch("/api/admin/orders").then(r => r.json()).then(d => { setOrders(d.orders || []); setLoading(false); }); }, []);
  if (loading) return <div className="flex justify-center pt-20"><Loader2 className="h-8 w-8 animate-spin text-brand-red" /></div>;
  const byPhone: Record<string, { phone: string; name: string; orders: number; spent: number; last: string }> = {};
  for (const o of orders) {
    byPhone[o.phone] ||= { phone: o.phone, name: o.customerName || "", orders: 0, spent: 0, last: o.createdAt };
    byPhone[o.phone].orders += 1;
    if (o.status !== "cancelled") byPhone[o.phone].spent += o.totalPaisa;
    if (o.createdAt > byPhone[o.phone].last) byPhone[o.phone].last = o.createdAt;
    if (o.customerName) byPhone[o.phone].name = o.customerName;
  }
  const list = Object.values(byPhone).sort((a, b) => b.spent - a.spent);
  return (
    <div className="mx-auto max-w-4xl p-4 md:p-6">
      <h1 className="text-2xl font-black text-brand-ink">Customers</h1>
      <p className="text-sm text-gray-500">{list.length} unique customers (from orders).</p>
      <div className="mt-4 space-y-3">
        {list.length === 0 && <p className="rounded-3xl bg-white p-8 text-center text-sm text-gray-400 shadow-sm">No customers yet.</p>}
        {list.map(c => (
          <div key={c.phone} className="flex items-center justify-between rounded-3xl bg-white p-4 shadow-sm border border-gray-100">
            <div>
              <p className="font-bold">{c.name || "Guest"} · {c.phone}</p>
              <p className="text-xs text-gray-500">{c.orders} order(s) · Last: {new Date(c.last).toLocaleDateString()}</p>
            </div>
            <div className="text-right">
              <p className="font-black text-brand-red">{formatPKR(c.spent)}</p>
              <a href={`https://wa.me/92${c.phone.replace(/^0/, "")}`} target="_blank" rel="noreferrer" className="text-xs font-bold text-green-600 underline">WhatsApp</a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

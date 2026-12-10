"use client";
import { useState } from "react";
import { PackageSearch, Loader2 } from "lucide-react";
import { formatPKR, statusLabel, statusStep, ORDER_STATUSES } from "@/lib/utils";
import { WhatsAppButton } from "@/components/whatsapp-button";

export default function TrackPage() {
  const [ref, setRef] = useState("");
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const track = async () => {
    if (!ref.trim()) { setError("Enter your tracking reference or order number."); return; }
    setLoading(true); setError(""); setOrder(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(ref.trim().toUpperCase())}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Order not found.");
      setOrder(data.order);
    } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  };

  const step = order ? statusStep(order.status) : 0;
  const cancelled = order?.status === "cancelled";

  return (
    <div className="mx-auto max-w-2xl px-4 pt-4">
      <h1 className="text-2xl font-black text-brand-ink">Track Your Order</h1>
      <p className="text-sm text-gray-500">Enter your tracking reference (shown on order confirmation).</p>
      <div className="mt-4 rounded-3xl bg-white p-5 shadow-sm border border-gray-100">
        <div className="flex gap-2">
          <input value={ref} onChange={e => setRef(e.target.value.toUpperCase())} placeholder="e.g. ABCD1234" className="flex-1 rounded-full border border-gray-200 px-4 py-3 text-sm font-bold uppercase outline-none focus:border-brand-red" onKeyDown={e => e.key === "Enter" && track()} />
          <button onClick={track} disabled={loading} className="flex items-center gap-2 rounded-full bg-brand-red px-5 py-3 text-sm font-bold text-white disabled:opacity-60">{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <PackageSearch className="h-4 w-4" />} Track</button>
        </div>
        {error && <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">{error}</p>}
        {order && (
          <div className="mt-5">
            <div className="flex justify-between text-sm"><span className="text-gray-500">Order</span><span className="font-black">{order.orderNumber}</span></div>
            <div className="mt-1 flex justify-between text-sm"><span className="text-gray-500">Date</span><span>{new Date(order.createdAt).toLocaleString()}</span></div>
            <div className="mt-1 flex justify-between text-sm"><span className="text-gray-500">Total</span><span className="font-black">{formatPKR(order.totalPaisa)} (FREE delivery)</span></div>
            <div className="mt-5">
              {cancelled ? (
                <p className="rounded-2xl bg-red-50 px-4 py-3 text-center text-sm font-bold text-red-600">This order was cancelled. Please contact us on WhatsApp for help.</p>
              ) : (
                <ol className="space-y-3">
                  {ORDER_STATUSES.filter(s => s.key !== "cancelled").map(s => {
                    const done = step >= s.step;
                    const current = step === s.step;
                    return (
                      <li key={s.key} className="flex items-center gap-3">
                        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-black ${done ? "bg-brand-red text-white" : "bg-gray-100 text-gray-400"} ${current ? "ring-4 ring-red-100" : ""}`}>{s.step}</span>
                        <span className={`text-sm font-semibold ${done ? "text-brand-ink" : "text-gray-400"}`}>{s.label}</span>
                        {current && <span className="ml-auto rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-bold text-brand-red">Current</span>}
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
            <div className="mt-5 rounded-2xl bg-gray-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-gray-500">Items</p>
              {order.items.map((it: any) => (
                <div key={it.id} className="mt-1 flex justify-between text-sm"><span>{it.quantity} × {it.productName}{it.sizeName ? ` (${it.sizeName})` : ""}</span><span>{formatPKR(it.totalPaisa)}</span></div>
              ))}
            </div>
            <div className="mt-4 text-center"><WhatsAppButton label="Contact Us on WhatsApp" message={`Assalam-o-Alaikum Zupi! I need help with order ${order.orderNumber}.`} /></div>
          </div>
        )}
      </div>
      <div className="mt-4 rounded-3xl bg-white p-5 text-center shadow-sm">
        <p className="text-sm font-semibold text-gray-600">Lost your reference?</p>
        <a href="/orders" className="mt-2 inline-block rounded-full bg-brand-ink px-5 py-2.5 text-sm font-bold text-white">Find by Phone Number</a>
      </div>
    </div>
  );
}

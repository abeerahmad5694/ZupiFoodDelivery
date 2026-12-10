"use client";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { formatPKR, statusLabel } from "@/lib/utils";
import { WhatsAppButton } from "@/components/whatsapp-button";

export default function OrdersPage() {
  const [phone, setPhone] = useState("");
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  const search = async () => {
    if (!phone.trim()) { setError("Enter your phone number."); return; }
    setLoading(true); setError("");
    try {
      const res = await fetch(`/api/orders?phone=${encodeURIComponent(phone.trim())}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "No orders found.");
      setOrders(data.orders); setSearched(true);
    } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 pt-4">
      <h1 className="text-2xl font-black text-brand-ink">My Orders</h1>
      <p className="text-sm text-gray-500">Enter the phone number you used to order.</p>
      <div className="mt-4 rounded-3xl bg-white p-5 shadow-sm border border-gray-100">
        <div className="flex gap-2">
          <input value={phone} onChange={e => setPhone(e.target.value)} inputMode="tel" placeholder="03XX XXXXXXX" className="flex-1 rounded-full border border-gray-200 px-4 py-3 text-sm outline-none focus:border-brand-red" onKeyDown={e => e.key === "Enter" && search()} />
          <button onClick={search} disabled={loading} className="rounded-full bg-brand-red px-5 py-3 text-sm font-bold text-white disabled:opacity-60">{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Find"}</button>
        </div>
        {error && <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">{error}</p>}
        {searched && orders.length === 0 && <p className="mt-4 text-center text-sm text-gray-500">No orders found for this number.</p>}
        <div className="mt-4 space-y-3">
          {orders.map(o => (
            <a key={o.id} href={`/track?ref=${o.trackingRef}`} className="block rounded-2xl border border-gray-100 bg-gray-50 p-4">
              <div className="flex justify-between text-sm"><span className="font-black">{o.orderNumber}</span><span className="font-bold text-brand-red">{statusLabel(o.status)}</span></div>
              <div className="mt-1 flex justify-between text-xs text-gray-500"><span>{new Date(o.createdAt).toLocaleString()}</span><span>{formatPKR(o.totalPaisa)} · FREE delivery</span></div>
              <p className="mt-1 text-xs text-gray-500">{o.items.length} item(s) · Ref: {o.trackingRef}</p>
            </a>
          ))}
        </div>
        <div className="mt-4 text-center"><WhatsAppButton label="Contact Us on WhatsApp" message="Assalam-o-Alaikum Zupi! I need help finding my orders." /></div>
      </div>
    </div>
  );
}

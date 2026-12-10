"use client";
import { useEffect, useState } from "react";
import { PackageSearch, Loader2, ChevronDown, Phone } from "lucide-react";
import { formatPKR, statusLabel, statusStep, ORDER_STATUSES } from "@/lib/utils";
import { WhatsAppButton } from "@/components/whatsapp-button";

const CUST_KEY = "zupi_customer_v1";

export default function TrackPage() {
  const [phone, setPhone] = useState("");
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);
  const [openId, setOpenId] = useState<number | null>(null);
  const [mode, setMode] = useState<"phone" | "ref">("phone");
  const [ref, setRef] = useState("");
  const [refOrder, setRefOrder] = useState<any>(null);
  const [refLoading, setRefLoading] = useState(false);
  const [refError, setRefError] = useState("");

  // Prefill saved phone and auto-load that customer's orders
  useEffect(() => {
    try {
      const raw = localStorage.getItem(CUST_KEY);
      if (raw) {
        const c = JSON.parse(raw);
        if (c.phone) {
          setPhone(c.phone);
          loadOrders(c.phone);
        }
      }
    } catch {}
    // support /track?ref=... deep links (e.g. from order history)
    const params = new URLSearchParams(window.location.search);
    const r = params.get("ref");
    if (r) {
      setMode("ref");
      setRef(r.toUpperCase());
      trackRef(r.toUpperCase());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadOrders = async (p: string) => {
    if (!p.trim()) { setError("Enter your phone number."); return; }
    setLoading(true); setError(""); setSearched(true);
    try {
      const res = await fetch(`/api/orders?phone=${encodeURIComponent(p.trim())}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "No orders found.");
      // API returns newest first — keep that order
      setOrders(data.orders);
      // Auto-expand the most recent order
      setOpenId(data.orders.length ? data.orders[0].id : null);
    } catch (e: any) { setError(e.message); setOrders([]); } finally { setLoading(false); }
  };

  const trackRef = async (r: string) => {
    if (!r.trim()) { setRefError("Enter your tracking reference."); return; }
    setRefLoading(true); setRefError(""); setRefOrder(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(r.trim().toUpperCase())}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Order not found.");
      setRefOrder(data.order);
    } catch (e: any) { setRefError(e.message); } finally { setRefLoading(false); }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 pt-4">
      <h1 className="text-2xl font-black text-brand-ink">Track Your Orders</h1>
      <p className="text-sm text-gray-500">Enter your phone number to see all your orders, newest first. Tap one to track it.</p>

      {/* Phone lookup (default) */}
      <div className="mt-4 rounded-3xl bg-white p-5 shadow-sm border border-gray-100">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Phone className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              value={phone}
              onChange={e => setPhone(e.target.value)}
              inputMode="tel"
              placeholder="03XX XXXXXXX"
              className="w-full rounded-full border border-gray-200 py-3 pl-11 pr-4 text-sm outline-none focus:border-brand-red"
              onKeyDown={e => e.key === "Enter" && loadOrders(phone)}
            />
          </div>
          <button
            onClick={() => loadOrders(phone)}
            disabled={loading}
            className="flex items-center gap-2 rounded-full bg-brand-red px-5 py-3 text-sm font-bold text-white disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <PackageSearch className="h-4 w-4" />} My Orders
          </button>
        </div>
        {error && <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">{error}</p>}
        {searched && !loading && orders.length === 0 && !error && (
          <p className="mt-4 text-center text-sm text-gray-500">No orders found for this number.</p>
        )}

        {/* Orders list — recent first, click to expand tracking */}
        <div className="mt-4 space-y-3">
          {orders.map((o, idx) => {
            const open = openId === o.id;
            const step = statusStep(o.status);
            const cancelled = o.status === "cancelled";
            return (
              <div key={o.id} className="overflow-hidden rounded-2xl border border-gray-100 bg-gray-50">
                <button
                  onClick={() => setOpenId(open ? null : o.id)}
                  className="flex w-full items-center gap-3 p-4 text-left"
                  aria-expanded={open}
                >
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-black ${idx === 0 ? "bg-brand-gold text-brand-ink" : "bg-white text-gray-500 border border-gray-200"}`}>
                    {idx + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="font-black">{o.orderNumber}</span>
                      {idx === 0 && <span className="rounded-full bg-brand-gold/20 px-2 py-0.5 text-[10px] font-black text-brand-ink">LATEST</span>}
                    </span>
                    <span className="mt-0.5 block text-xs text-gray-500">
                      {new Date(o.createdAt).toLocaleString()} · {o.items.length} item(s)
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="block text-sm font-black text-brand-red">{statusLabel(o.status)}</span>
                    <span className="block text-xs font-bold text-gray-500">{formatPKR(o.totalPaisa)}</span>
                  </span>
                  <ChevronDown className={`h-4 w-4 shrink-0 text-gray-400 transition ${open ? "rotate-180" : ""}`} />
                </button>

                {open && (
                  <div className="border-t border-gray-100 bg-white p-4">
                    <div className="flex justify-between text-sm"><span className="text-gray-500">Order</span><span className="font-black">{o.orderNumber}</span></div>
                    <div className="mt-1 flex justify-between text-sm"><span className="text-gray-500">Date</span><span>{new Date(o.createdAt).toLocaleString()}</span></div>
                    <div className="mt-1 flex justify-between text-sm"><span className="text-gray-500">Total</span><span className="font-black">{formatPKR(o.totalPaisa)} (FREE delivery)</span></div>
                    <div className="mt-1 flex justify-between text-sm"><span className="text-gray-500">Ref</span><span className="font-bold">{o.trackingRef}</span></div>

                    <div className="mt-4">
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

                    <div className="mt-4 rounded-2xl bg-gray-50 p-4">
                      <p className="text-xs font-bold uppercase tracking-wide text-gray-500">Items</p>
                      {o.items.map((it: any) => (
                        <div key={it.id} className="mt-1 flex justify-between text-sm">
                          <span>{it.quantity} × {it.productName}{it.sizeName ? ` (${it.sizeName})` : ""}</span>
                          <span>{formatPKR(it.totalPaisa)}</span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 text-center">
                      <WhatsAppButton label="Contact Us on WhatsApp" message={`Assalam-o-Alaikum Zupi! I need help with order ${o.orderNumber}.`} />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Secondary: track by reference */}
      <div className="mt-4 rounded-3xl bg-white p-5 shadow-sm border border-gray-100">
        <button onClick={() => setMode(mode === "ref" ? "phone" : "ref")} className="flex w-full items-center justify-between text-sm font-bold text-gray-600">
          <span>Track by reference code instead</span>
          <ChevronDown className={`h-4 w-4 transition ${mode === "ref" ? "rotate-180" : ""}`} />
        </button>
        {mode === "ref" && (
          <div className="mt-3">
            <div className="flex gap-2">
              <input
                value={ref}
                onChange={e => setRef(e.target.value.toUpperCase())}
                placeholder="e.g. ABCD1234"
                className="flex-1 rounded-full border border-gray-200 px-4 py-3 text-sm font-bold uppercase outline-none focus:border-brand-red"
                onKeyDown={e => e.key === "Enter" && trackRef(ref)}
              />
              <button onClick={() => trackRef(ref)} disabled={refLoading} className="flex items-center gap-2 rounded-full bg-brand-ink px-5 py-3 text-sm font-bold text-white disabled:opacity-60">
                {refLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <PackageSearch className="h-4 w-4" />} Track
              </button>
            </div>
            {refError && <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">{refError}</p>}
            {refOrder && (
              <div className="mt-4 rounded-2xl bg-gray-50 p-4">
                <div className="flex justify-between text-sm"><span className="font-black">{refOrder.orderNumber}</span><span className="font-bold text-brand-red">{statusLabel(refOrder.status)}</span></div>
                <div className="mt-1 flex justify-between text-xs text-gray-500"><span>{new Date(refOrder.createdAt).toLocaleString()}</span><span>{formatPKR(refOrder.totalPaisa)}</span></div>
                <a href={`/track?ref=${refOrder.trackingRef}`} className="mt-2 inline-block text-xs font-bold text-brand-red underline">Open full tracking →</a>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-4 rounded-3xl bg-white p-5 text-center shadow-sm">
        <p className="text-sm font-semibold text-gray-600">Want order history too?</p>
        <a href="/orders" className="mt-2 inline-block rounded-full bg-brand-ink px-5 py-2.5 text-sm font-bold text-white">Full Order History</a>
      </div>
    </div>
  );
}

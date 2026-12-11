"use client";
import { useEffect, useState } from "react";
import { ZupiLoader, ButtonSpinner } from "@/components/ui/spinner";
import { Printer, MapPin, Phone } from "lucide-react";
import { formatPKR, statusLabel, ORDER_STATUSES } from "@/lib/utils";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [q, setQ] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [openId, setOpenId] = useState<number | null>(null);

  const load = () => {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (q) params.set("q", q);
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    fetch(`/api/admin/orders?${params}`).then(r => r.json()).then(d => { setOrders(d.orders || []); setLoading(false); });
  };
  useEffect(() => { load(); const t = setInterval(load, 5000); return () => clearInterval(t); }, [status, from, to]);

  const updateStatus = async (id: number, s: string) => {
    setUpdatingId(id);
    try {
      await fetch("/api/admin/orders", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, status: s }) });
      await load();
    } finally { setUpdatingId(null); }
  };

  const [resetting, setResetting] = useState(false);
  const resetOrders = async () => {
    if (!window.confirm("Delete ALL orders? This clears the entire order history and cannot be undone.")) return;
    setResetting(true);
    try {
      const res = await fetch("/api/admin/orders/reset", { method: "POST" });
      if (!res.ok) throw new Error();
      await load();
    } catch {
      alert("Could not reset orders. Please try again.");
    } finally { setResetting(false); }
  };

  const printReceipt = (o: any) => {
    const w = window.open("", "_blank", "width=400,height=600");
    if (!w) return;
    const items = o.items.map((it: any) => `<tr><td>${it.quantity} × ${it.productName}${it.sizeName ? ` (${it.sizeName})` : ""}${it.extrasJson && it.extrasJson !== "[]" ? `<br><small>${JSON.parse(it.extrasJson).map((e: any) => e.name).join(", ")}</small>` : ""}</td><td style="text-align:right">${formatPKR(it.totalPaisa)}</td></tr>`).join("");
    w.document.write(`<html><head><title>Zupi Receipt ${o.orderNumber}</title><style>body{font-family:Arial,sans-serif;padding:20px;max-width:360px;margin:auto}h1{color:#E11D2E;text-align:center}table{width:100%;border-collapse:collapse}td{padding:4px 0;font-size:13px}.total{font-weight:bold;border-top:2px solid #000}</style></head><body>
      <div style="text-align:center"><img src="/zupi-logo.jpeg" style="width:140px;height:140px;object-fit:cover;border-radius:16px;margin:0 auto" /><h1>Zupi Fast Food</h1></div><p style="text-align:center;font-size:12px">FREE DELIVERY ON EVERY ORDER</p><hr>
      <p><b>Order:</b> ${o.orderNumber} · <b>Ref:</b> ${o.trackingRef}<br><b>Date:</b> ${new Date(o.createdAt).toLocaleString()}<br><b>Status:</b> ${statusLabel(o.status)}</p>
      <p><b>Phone:</b> ${o.phone}${o.customerName ? `<br><b>Name:</b> ${o.customerName}` : ""}${o.address ? `<br><b>Address:</b> ${o.address}` : ""}${o.notes ? `<br><b>Notes:</b> ${o.notes}` : ""}${o.latitude ? `<br><b>GPS:</b> ${o.latitude.toFixed(5)}, ${o.longitude.toFixed(5)}` : ""}</p>
      <table>${items}<tr><td>Subtotal</td><td style="text-align:right">${formatPKR(o.subtotalPaisa)}</td></tr><tr><td>Delivery</td><td style="text-align:right;color:green"><b>FREE</b></td></tr><tr class="total"><td>Total (COD)</td><td style="text-align:right">${formatPKR(o.totalPaisa)}</td></tr></table>
      <p style="text-align:center;font-size:12px;margin-top:16px">Thank you for ordering from Zupi!</p>
      <script>window.onload=()=>window.print()<\/script></body></html>`);
    w.document.close();
  };

  return (
    <div className="mx-auto max-w-5xl p-4 md:p-6">
      <h1 className="text-2xl font-black text-brand-ink">Orders</h1>
      <p className="text-sm text-gray-500">Auto-refreshes every 5 seconds.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <select value={status} onChange={e => setStatus(e.target.value)} className="rounded-full border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold">
          <option value="">All statuses</option>
          {ORDER_STATUSES.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
        </select>
        <input value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === "Enter" && load()} placeholder="Search order / phone / name" className="flex-1 rounded-full border border-gray-200 bg-white px-4 py-2.5 text-sm" />
        <input type="date" value={from} onChange={e => setFrom(e.target.value)} className="rounded-full border border-gray-200 bg-white px-3 py-2.5 text-sm" />
        <input type="date" value={to} onChange={e => setTo(e.target.value)} className="rounded-full border border-gray-200 bg-white px-3 py-2.5 text-sm" />
        <button onClick={load} className="rounded-full bg-brand-ink px-4 py-2.5 text-sm font-bold text-white">Filter</button>
        <button onClick={resetOrders} disabled={resetting} className="flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-bold text-red-600 active:scale-95 disabled:opacity-60">
          {resetting ? "Resetting…" : "Reset Orders"}
        </button>
      </div>
      {loading ? <ZupiLoader /> : (
        <div className="mt-4 space-y-3">
          {orders.length === 0 && <p className="rounded-3xl bg-white p-8 text-center text-sm text-gray-400 shadow-sm">No orders found.</p>}
          {orders.map(o => (
            <div key={o.id} className="rounded-3xl bg-white p-4 shadow-sm border border-gray-100">
              <button onClick={() => setOpenId(openId === o.id ? null : o.id)} className="flex w-full items-center justify-between gap-2 text-left">
                <span>
                  <span className="font-black text-brand-ink">{o.orderNumber}</span>
                  <span className="ml-2 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-bold text-brand-red">{statusLabel(o.status)}</span>
                  <span className="block text-xs text-gray-500">{new Date(o.createdAt).toLocaleString()} · {o.phone} · {formatPKR(o.totalPaisa)} (FREE delivery)</span>
                </span>
                <span className="text-xs font-bold text-brand-red">{openId === o.id ? "Hide" : "Details"}</span>
              </button>
              {openId === o.id && (
                <div className="mt-3 border-t border-dashed border-gray-200 pt-3">
                  <div className="grid gap-2 text-sm md:grid-cols-2">
                    <div><p className="font-bold">Customer</p><p className="text-gray-600">{o.customerName || "—"} · {o.phone}</p><p className="text-gray-600">{o.address || "No address"}</p>{o.notes && <p className="text-gray-600">Notes: {o.notes}</p>}{o.latitude && <p className="text-gray-600">GPS: {o.latitude.toFixed(5)}, {o.longitude.toFixed(5)}</p>}</div>
                    <div><p className="font-bold">Items</p>{o.items.map((it: any) => <p key={it.id} className="text-gray-600">{it.quantity} × {it.productName}{it.sizeName ? ` (${it.sizeName})` : ""} — {formatPKR(it.totalPaisa)}</p>)}</div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="flex items-center gap-1.5"><select value={o.status} onChange={e => updateStatus(o.id, e.target.value)} disabled={updatingId === o.id} className="rounded-full border border-gray-200 px-3 py-2 text-sm font-semibold disabled:opacity-60">
                      {ORDER_STATUSES.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
                    </select>{updatingId === o.id && <ButtonSpinner className="h-4 w-4 text-brand-red" />}</span>
                    <button onClick={() => printReceipt(o)} className="flex items-center gap-1.5 rounded-full bg-brand-ink px-4 py-2 text-sm font-bold text-white"><Printer className="h-4 w-4" /> Print Receipt</button>
                    <a href={`https://wa.me/92${o.phone.replace(/^0/, "")}`} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 rounded-full bg-[#25D366] px-4 py-2 text-sm font-bold text-white"><Phone className="h-4 w-4" /> WhatsApp Customer</a>
                    {o.latitude && <a href={`https://www.openstreetmap.org/?mlat=${o.latitude}&mlon=${o.longitude}#map=16/${o.latitude}/${o.longitude}`} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 rounded-full border border-gray-200 px-4 py-2 text-sm font-bold"><MapPin className="h-4 w-4" /> View Map</a>}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

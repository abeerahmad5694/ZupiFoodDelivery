"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Trash2 } from "lucide-react";
import { ButtonSpinner } from "@/components/ui/spinner";
import { useCart } from "@/lib/cart";
import { formatPKR } from "@/lib/utils";
import { WhatsAppButton } from "@/components/whatsapp-button";

const CUST_KEY = "zupi_customer_v1";

export default function CheckoutPage() {
  const { items, subtotalPaisa, clear } = useCart();
  const router = useRouter();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [locStatus, setLocStatus] = useState<"idle" | "loading" | "ok" | "denied">("idle");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const autoLocTried = useRef(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CUST_KEY);
      if (raw) {
        const c = JSON.parse(raw);
        setName(c.name || ""); setPhone(c.phone || ""); setAddress(c.address || ""); setNotes(c.notes || "");
      }
    } catch {}
    // Auto-share GPS as soon as checkout opens — no manual tap needed.
    // If the browser blocks it, the button below still works as a fallback.
    if (!autoLocTried.current) {
      autoLocTried.current = true;
      const t = setTimeout(() => requestLocation(), 500);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const requestLocation = () => {
    if (!navigator.geolocation) { setLocStatus("denied"); return; }
    setLocStatus("loading");
    navigator.geolocation.getCurrentPosition(
      (pos) => { setLat(pos.coords.latitude); setLng(pos.coords.longitude); setLocStatus("ok"); },
      () => setLocStatus("denied"),
      { timeout: 8000 }
    );
  };

  const clearSaved = () => {
    localStorage.removeItem(CUST_KEY);
    setName(""); setPhone(""); setAddress(""); setNotes("");
  };

  const placeOrder = async () => {
    setError("");
    if (!phone.trim() || phone.replace(/\s/g, "").length < 10) { setError("Please enter a valid phone number."); return; }
    if (items.length === 0) { setError("Your cart is empty."); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: phone.trim(), customerName: name.trim(), address: address.trim(), notes: notes.trim(),
          latitude: lat, longitude: lng,
          items: items.map(i => ({ productId: i.productId, dealId: i.dealId, sizeName: i.sizeName, extras: i.extras, quantity: i.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not place order.");
      try { localStorage.setItem(CUST_KEY, JSON.stringify({ name, phone, address, notes })); } catch {}
      clear();
      window.dispatchEvent(new CustomEvent("zupi:navigate"));
      router.push(`/order-success/${data.trackingRef}`);
    } catch (e: any) {
      setError(e.message || "Something went wrong. Please try again or contact us on WhatsApp.");
    } finally { setLoading(false); }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 pt-10 text-center">
        <div className="rounded-3xl bg-white p-10 shadow-sm">
          <p className="font-black text-brand-ink">Your cart is empty</p>
          <a href="/menu" className="mt-4 inline-block rounded-full bg-brand-red px-6 py-3 text-sm font-bold text-white">Browse Menu</a>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 pt-4">
      <h1 className="text-2xl font-black text-brand-ink">Checkout</h1>
      <p className="text-sm font-bold text-green-600">FREE DELIVERY ON EVERY ORDER</p>

      <div className="mt-4 rounded-3xl bg-white p-5 shadow-sm border border-gray-100">
        <h2 className="font-bold text-brand-ink">Order Summary</h2>
        <div className="mt-3 space-y-2">
          {items.map(it => (
            <div key={it.key} className="flex justify-between text-sm">
              <span className="text-gray-600">{it.quantity} × {it.name}{it.sizeName ? ` (${it.sizeName})` : ""}</span>
              <span className="font-semibold">{formatPKR(it.unitPricePaisa * it.quantity)}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 border-t border-dashed border-gray-200 pt-3">
          <div className="flex justify-between text-sm"><span className="text-gray-500">Subtotal</span><span>{formatPKR(subtotalPaisa)}</span></div>
          <div className="flex justify-between text-sm"><span className="text-gray-500">Delivery</span><span className="font-black text-green-600">FREE</span></div>
          <div className="mt-1 flex justify-between font-black"><span>Total</span><span>{formatPKR(subtotalPaisa)}</span></div>
        </div>
      </div>

      <div className="mt-4 rounded-3xl bg-white p-5 shadow-sm border border-gray-100">
        <h2 className="font-bold text-brand-ink">Your Details</h2>
        <p className="mt-1 text-xs text-gray-500">Only your phone number is required. Your details are saved on this device for next time.</p>
        <div className="mt-4 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500">Phone Number <span className="text-brand-red">*</span></label>
            <input value={phone} onChange={e => setPhone(e.target.value)} inputMode="tel" placeholder="03XX XXXXXXX" className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-brand-red focus:ring-2 focus:ring-red-100" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500">Name (optional)</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="Your name" className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-brand-red" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500">Delivery Address (optional)</label>
            <textarea value={address} onChange={e => setAddress(e.target.value)} rows={3} placeholder="House / street / area..." className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-brand-red" />
            <p className="mt-1 text-[11px] text-gray-400">A delivery address is needed for delivery if GPS location is unavailable.</p>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500">Delivery Notes (optional)</label>
            <input value={notes} onChange={e => setNotes(e.target.value)} placeholder="e.g. less spicy, call on arrival" className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-brand-red" />
          </div>
          <div className="rounded-2xl bg-gray-50 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-sm font-semibold">
                <MapPin className="h-5 w-5 text-brand-red" /> GPS Location
                {locStatus === "ok" && <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-black text-green-700">AUTO</span>}
              </span>
              <button onClick={requestLocation} disabled={locStatus === "loading"} className="rounded-full bg-brand-ink px-4 py-2 text-xs font-bold text-white active:scale-95 disabled:opacity-60">
                {locStatus === "loading" ? "Locating..." : locStatus === "ok" ? "Update" : "Share My Location"}
              </button>
            </div>
            {locStatus === "ok" && <p className="mt-2 text-xs font-semibold text-green-600">✓ Location captured automatically ({lat?.toFixed(5)}, {lng?.toFixed(5)}). No need to enter it manually.</p>}
            {locStatus === "denied" && <p className="mt-2 text-xs text-amber-600">Location not shared. Please enter your delivery address above so we can deliver.</p>}
            {locStatus === "idle" && <p className="mt-2 text-xs text-gray-400">We&apos;ll capture your location automatically for fast delivery.</p>}
          </div>
          {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">{error}</p>}
          <button onClick={placeOrder} disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-red py-4 text-sm font-bold text-white shadow-lg shadow-red-200 active:scale-95 disabled:opacity-60">
            {loading ? <><ButtonSpinner className="h-5 w-5" /> Sending your order…</> : <>Place Order — {formatPKR(subtotalPaisa)} (FREE Delivery)</>}
          </button>
          <p className="text-center text-xs text-gray-400">Payment: Cash on Delivery · No account needed</p>
          <div className="flex items-center justify-between gap-2">
            <button onClick={clearSaved} className="flex items-center gap-1 text-xs font-semibold text-gray-400 underline"><Trash2 className="h-3.5 w-3.5" /> Clear saved details</button>
            <WhatsAppButton label="Contact Us" message="Assalam-o-Alaikum Zupi! I need help placing my order." className="px-4 py-2 text-xs" />
          </div>
        </div>
      </div>
    </div>
  );
}

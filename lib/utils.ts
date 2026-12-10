import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }
export function slugify(s: string) {
  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "item";
}
export function formatPKR(paisa: number) {
  const rupees = paisa / 100;
  return `Rs. ${rupees % 1 === 0 ? rupees.toLocaleString("en-PK") : rupees.toFixed(2)}`;
}
export function paisaToRupees(paisa: number) { return paisa / 100; }
export function rupeesToPaisa(r: number) { return Math.round(r * 100); }
export function genOrderNumber() {
  const d = new Date();
  const y = d.getFullYear().toString().slice(2);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `ZUPI-${y}${m}${day}-${rand}`;
}
export function genTrackingRef() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 8; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return s;
}
export function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] || c));
}
export const ORDER_STATUSES = [
  { key: "received", label: "Order Received", step: 1 },
  { key: "confirmed", label: "Confirmed", step: 2 },
  { key: "preparing", label: "Preparing", step: 3 },
  { key: "ready", label: "Ready for Delivery", step: 4 },
  { key: "out_for_delivery", label: "Out for Delivery", step: 5 },
  { key: "delivered", label: "Delivered", step: 6 },
  { key: "cancelled", label: "Cancelled", step: 0 },
] as const;
export type OrderStatus = typeof ORDER_STATUSES[number]["key"];
export function statusLabel(k: string) {
  return ORDER_STATUSES.find((s) => s.key === k)?.label || k;
}
export function statusStep(k: string) {
  return ORDER_STATUSES.find((s) => s.key === k)?.step || 0;
}
export const WHATSAPP_NUMBER = "923367804302";
export const WHATSAPP_DISPLAY = "0336 7804302";
export function whatsappLink(message?: string) {
  const text = message || "Assalam-o-Alaikum Zupi! I need help with my order.";
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}


// Right-size + modern-format images (Unsplash serves WebP/AVIF via auto=format).
// Cuts image weight dramatically on mobile vs the raw w=800 URLs stored in the DB.
const FALLBACK_IMG = "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&q=70&auto=format&fit=crop";
export function imgSrc(url: string | null | undefined, w = 400): string {
  if (!url) return FALLBACK_IMG;
  if (!url.includes("images.unsplash.com")) return url;
  try {
    const u = new URL(url);
    u.searchParams.set("w", String(w));
    u.searchParams.set("q", "70");
    u.searchParams.set("auto", "format");
    u.searchParams.set("fit", "crop");
    return u.toString();
  } catch {
    return url;
  }
}

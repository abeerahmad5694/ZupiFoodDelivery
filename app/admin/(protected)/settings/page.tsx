"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";

function SettingsInner() {
  const params = useSearchParams();
  const mustChange = params.get("change") === "1";
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [cur, setCur] = useState("");
  const [next, setNext] = useState("");
  const [pwMsg, setPwMsg] = useState("");

  useEffect(() => { fetch("/api/admin/settings").then(r => r.json()).then(d => { setSettings(d.settings); setLoading(false); }); }, []);
  const save = async () => { await fetch("/api/admin/settings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(settings) }); setSaved(true); setTimeout(() => setSaved(false), 2000); };
  const changePw = async () => {
    const res = await fetch("/api/auth/change-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ currentPassword: cur, newPassword: next }) });
    const data = await res.json();
    setPwMsg(res.ok ? "Password changed ✓" : (data.error || "Failed"));
    if (res.ok) setTimeout(() => window.location.href = "/admin", 1000);
  };
  if (loading || !settings) return <div className="flex justify-center pt-20"><Loader2 className="h-8 w-8 animate-spin text-brand-red" /></div>;
  const field = (key: string, label: string) => (
    <div><label className="text-xs font-bold text-gray-500">{label}</label><input value={settings[key] || ""} onChange={e => setSettings({ ...settings, [key]: e.target.value })} className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm" /></div>
  );
  return (
    <div className="mx-auto max-w-2xl p-4 md:p-6">
      <h1 className="text-2xl font-black text-brand-ink">Settings</h1>
      {mustChange && <div className="mt-3 rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm font-bold text-amber-800">⚠️ You must change the default password below before continuing.</div>}
      <div className="mt-4 space-y-4 rounded-3xl bg-white p-5 shadow-sm border border-gray-100">
        {field("business_name", "Business name")}
        {field("tagline", "Tagline")}
        {field("contact_phone", "Contact phone")}
        {field("whatsapp_number", "WhatsApp number (with country code, e.g. 923367804302)")}
        {field("currency", "Currency")}
        {field("free_delivery_title", "Free delivery title")}
        {field("free_delivery_subtitle", "Free delivery subtitle")}
        {field("announcement_text", "Homepage announcement")}
        {field("receipt_footer", "Receipt footer")}
        <button onClick={save} className="w-full rounded-full bg-brand-red py-3.5 text-sm font-bold text-white">{saved ? "Saved ✓" : "Save Settings"}</button>
      </div>
      <div className="mt-4 rounded-3xl bg-white p-5 shadow-sm border border-gray-100">
        <h2 className="font-black">Change Admin Password</h2>
        <div className="mt-3 space-y-3">
          <input type="password" value={cur} onChange={e => setCur(e.target.value)} placeholder="Current password" className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm" />
          <input type="password" value={next} onChange={e => setNext(e.target.value)} placeholder="New password (min 8 chars)" className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm" />
          {pwMsg && <p className="text-sm font-bold text-gray-600">{pwMsg}</p>}
          <button onClick={changePw} className="w-full rounded-full bg-brand-ink py-3.5 text-sm font-bold text-white">Change Password</button>
        </div>
      </div>
    </div>
  );
}

export default function AdminSettingsPage() {
  return <Suspense fallback={<div className="flex justify-center pt-20"><Loader2 className="h-8 w-8 animate-spin text-brand-red" /></div>}><SettingsInner /></Suspense>;
}

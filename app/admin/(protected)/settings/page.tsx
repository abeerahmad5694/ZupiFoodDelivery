"use client";
import { Suspense, useEffect, useState } from "react";
import { ZupiLoader, ButtonSpinner } from "@/components/ui/spinner";
import { useSearchParams } from "next/navigation";

function SettingsInner() {
  const params = useSearchParams();
  const mustChange = params.get("change") === "1";
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [cur, setCur] = useState("");
  const [next, setNext] = useState("");
  const [pwMsg, setPwMsg] = useState("");
  const [pwLoading, setPwLoading] = useState(false);

  useEffect(() => { fetch("/api/admin/settings").then(r => r.json()).then(d => { setSettings(d.settings); setLoading(false); }); }, []);
  const save = async () => { setSaving(true); try { await fetch("/api/admin/settings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(settings) }); setSaved(true); setTimeout(() => setSaved(false), 2000); } finally { setSaving(false); } };
  const changePw = async () => {
    setPwLoading(true);
    try {
    const res = await fetch("/api/auth/change-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ currentPassword: cur, newPassword: next }) });
    const data = await res.json();
    setPwMsg(res.ok ? "Password changed ✓" : (data.error || "Failed"));
    if (res.ok) setTimeout(() => window.location.href = "/admin", 1000);
    } finally { setPwLoading(false); }
  };
  if (loading || !settings) return <ZupiLoader />;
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
        <button onClick={save} disabled={saving} className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-red py-3.5 text-sm font-bold text-white disabled:opacity-70">{saved ? "Saved ✓" : saving ? <><ButtonSpinner /> Saving…</> : "Save Settings"}</button>
      </div>
      <div className="mt-4 rounded-3xl bg-white p-5 shadow-sm border border-gray-100">
        <h2 className="font-black">Change Admin Password</h2>
        <div className="mt-3 space-y-3">
          <input type="password" value={cur} onChange={e => setCur(e.target.value)} placeholder="Current password" className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm" />
          <input type="password" value={next} onChange={e => setNext(e.target.value)} placeholder="New password (min 8 chars)" className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm" />
          {pwMsg && <p className="text-sm font-bold text-gray-600">{pwMsg}</p>}
          <button onClick={changePw} disabled={pwLoading} className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-ink py-3.5 text-sm font-bold text-white disabled:opacity-70">{pwLoading ? <><ButtonSpinner /> Updating…</> : "Change Password"}</button>
        </div>
      </div>
    </div>
  );
}

export default function AdminSettingsPage() {
  return <Suspense fallback={<ZupiLoader />}><SettingsInner /></Suspense>;
}

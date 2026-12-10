"use client";
import { useEffect, useState } from "react";
import { ZupiLoader, ButtonSpinner } from "@/components/ui/spinner";

export default function AdminSchedulePage() {
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  useEffect(() => { fetch("/api/admin/settings").then(r => r.json()).then(d => { setSettings(d.settings); setLoading(false); }); }, []);
  const save = async () => { setSaving(true); try { await fetch("/api/admin/settings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(settings) }); setSaved(true); setTimeout(() => setSaved(false), 2000); } finally { setSaving(false); } };
  if (loading || !settings) return <ZupiLoader />;
  return (
    <div className="mx-auto max-w-2xl p-4 md:p-6">
      <h1 className="text-2xl font-black text-brand-ink">Opening Hours & Schedule</h1>
      <div className="mt-4 rounded-3xl bg-white p-5 shadow-sm border border-gray-100">
        <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" checked={settings.is_open !== "0"} onChange={e => setSettings({ ...settings, is_open: e.target.checked ? "1" : "0" })} /> Business is OPEN for orders</label>
        <p className="mt-1 text-xs text-gray-500">When closed, customers see a professional closed message but can still browse the menu.</p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div><label className="text-xs font-bold text-gray-500">Opening time</label><input type="time" value={settings.opening_time} onChange={e => setSettings({ ...settings, opening_time: e.target.value })} className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm" /></div>
          <div><label className="text-xs font-bold text-gray-500">Closing time</label><input type="time" value={settings.closing_time} onChange={e => setSettings({ ...settings, closing_time: e.target.value })} className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm" /></div>
        </div>
        <div className="mt-4"><label className="text-xs font-bold text-gray-500">Order preparation message</label><input value={settings.prep_message} onChange={e => setSettings({ ...settings, prep_message: e.target.value })} className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm" /></div>
        <p className="mt-4 text-xs text-gray-500">Tip: Use Menu → Products to set per-product availability windows and out-of-stock toggles.</p>
        <button onClick={save} disabled={saving} className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-brand-red py-3.5 text-sm font-bold text-white disabled:opacity-70">{saved ? "Saved ✓" : saving ? <><ButtonSpinner /> Saving…</> : "Save Schedule"}</button>
      </div>
    </div>
  );
}

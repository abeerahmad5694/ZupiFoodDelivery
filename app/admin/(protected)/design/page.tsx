"use client";
import { useEffect, useState } from "react";
import { ZupiLoader, ButtonSpinner } from "@/components/ui/spinner";

const PRESETS = [
  { key: "compact", label: "Compact Grid", desc: "Dense 5-column grid — more items visible." },
  { key: "standard", label: "Standard Food Delivery Grid", desc: "Balanced 2/4-column grid — foodpanda style." },
  { key: "large", label: "Large Image Cards", desc: "Big horizontal cards with large photos." },
  { key: "featured", label: "Featured Products Layout", desc: "Standard grid with featured items highlighted." },
];

export default function AdminDesignPage() {
  const [settings, setSettings] = useState<any>(null);
  const [banners, setBanners] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = () => fetch("/api/admin/settings").then(r => r.json()).then(d => { setSettings(d.settings); setBanners(d.banners || []); setLoading(false); });
  useEffect(() => { load(); }, []);

  const save = async () => {
    await fetch("/api/admin/settings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...settings, banners }) });
    setSaved(true); setTimeout(() => setSaved(false), 2000);
  };

  if (loading || !settings) return <ZupiLoader />;

  return (
    <div className="mx-auto max-w-4xl p-4 md:p-6">
      <h1 className="text-2xl font-black text-brand-ink">Homepage Design</h1>
      <p className="text-sm text-gray-500">Changes apply instantly to the customer homepage.</p>

      <div className="mt-4 rounded-3xl bg-white p-5 shadow-sm border border-gray-100">
        <h2 className="font-black">Layout Preset</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {PRESETS.map(p => (
            <button key={p.key} onClick={() => setSettings({ ...settings, layout_preset: p.key })} className={`rounded-2xl border-2 p-4 text-left ${settings.layout_preset === p.key ? "border-brand-red bg-red-50" : "border-gray-100"}`}>
              <p className="font-bold">{p.label}</p><p className="mt-1 text-xs text-gray-500">{p.desc}</p>
            </button>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div><label className="text-xs font-bold text-gray-500">Mobile columns</label><select value={settings.mobile_columns} onChange={e => setSettings({ ...settings, mobile_columns: e.target.value })} className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm"><option value="2">2</option><option value="3">3</option></select></div>
          <div><label className="text-xs font-bold text-gray-500">Desktop columns</label><select value={settings.desktop_columns} onChange={e => setSettings({ ...settings, desktop_columns: e.target.value })} className="mt-1 w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm"><option value="3">3</option><option value="4">4</option><option value="5">5</option></select></div>
        </div>
      </div>

      <div className="mt-4 rounded-3xl bg-white p-5 shadow-sm border border-gray-100">
        <h2 className="font-black">Sections</h2>
        <div className="mt-3 space-y-2">
          {[
            ["show_banners", "Promotional banners"], ["show_categories", "Categories"], ["show_deals", "Deals section"], ["show_popular", "Popular items"], ["show_recommended", "Recommended"],
          ].map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={settings[key] !== "0"} onChange={e => setSettings({ ...settings, [key]: e.target.checked ? "1" : "0" })} /> {label}</label>
          ))}
        </div>
        <div className="mt-4 space-y-3">
          <div><label className="text-xs font-bold text-gray-500">Announcement bar</label><input value={settings.announcement_text} onChange={e => setSettings({ ...settings, announcement_text: e.target.value })} className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm" /></div>
          <div><label className="text-xs font-bold text-gray-500">Free delivery title</label><input value={settings.free_delivery_title} onChange={e => setSettings({ ...settings, free_delivery_title: e.target.value })} className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm" /></div>
          <div><label className="text-xs font-bold text-gray-500">Free delivery subtitle</label><input value={settings.free_delivery_subtitle} onChange={e => setSettings({ ...settings, free_delivery_subtitle: e.target.value })} className="mt-1 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm" /></div>
          <div><label className="text-xs font-bold text-gray-500">Homepage background</label><input type="color" value={settings.homepage_bg} onChange={e => setSettings({ ...settings, homepage_bg: e.target.value })} className="mt-1 h-11 w-full rounded-xl border border-gray-200" /></div>
        </div>
      </div>

      <div className="mt-4 rounded-3xl bg-white p-5 shadow-sm border border-gray-100">
        <h2 className="font-black">Banners</h2>
        {banners.map((b, i) => (
          <div key={i} className="mt-3 space-y-2 rounded-2xl border border-gray-100 p-3">
            <input value={b.title} onChange={e => { const nb = [...banners]; nb[i].title = e.target.value; setBanners(nb); }} placeholder="Title" className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm" />
            <input value={b.subtitle} onChange={e => { const nb = [...banners]; nb[i].subtitle = e.target.value; setBanners(nb); }} placeholder="Subtitle" className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm" />
            <input value={b.imageUrl} onChange={e => { const nb = [...banners]; nb[i].imageUrl = e.target.value; setBanners(nb); }} placeholder="Image URL" className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm" />
            <input value={b.linkUrl} onChange={e => { const nb = [...banners]; nb[i].linkUrl = e.target.value; setBanners(nb); }} placeholder="Link (e.g. /menu)" className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm" />
            <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={b.isActive !== 0} onChange={e => { const nb = [...banners]; nb[i].isActive = e.target.checked ? 1 : 0; setBanners(nb); }} /> Active</label>
            <button onClick={() => setBanners(banners.filter((_, j) => j !== i))} className="text-xs font-bold text-red-500">Remove banner</button>
          </div>
        ))}
        <button onClick={() => setBanners([...banners, { title: "", subtitle: "", imageUrl: "", linkUrl: "/menu", isActive: 1 }])} className="mt-3 rounded-full bg-gray-100 px-4 py-2 text-xs font-bold">+ Add Banner</button>
      </div>

      <button onClick={async () => { setSaving(true); try { await save(); } finally { setSaving(false); } }} disabled={saving} className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-brand-red py-4 text-sm font-bold text-white shadow-lg shadow-red-200 disabled:opacity-70">{saved ? "Saved ✓" : saving ? <><ButtonSpinner /> Saving…</> : "Save Design"}</button>
      <a href="/" target="_blank" className="mt-2 block text-center text-sm font-bold text-brand-red underline">Preview homepage →</a>
    </div>
  );
}

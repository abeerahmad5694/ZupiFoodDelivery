"use client";
import { useEffect, useState } from "react";
import { ZupiLoader, ButtonSpinner } from "@/components/ui/spinner";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { formatPKR } from "@/lib/utils";

export default function AdminDealsPage() {
  const [deals, setDeals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>(null);

  const load = () => fetch("/api/admin/deals").then(r => r.json()).then(d => { setDeals(d.deals || []); setLoading(false); });
  useEffect(() => { load(); }, []);
  const openNew = () => { setEditing("new"); setForm({ name: "", description: "", imageUrl: "", dealPriceRupees: "", originalPriceRupees: "", startDate: "", endDate: "", isActive: true, isFeatured: false, sortOrder: 0, items: [] }); };
  const openEdit = (d: any) => { setEditing(d.id); setForm({ name: d.name, description: d.description, imageUrl: d.imageUrl, dealPriceRupees: d.dealPricePaisa / 100, originalPriceRupees: d.originalPricePaisa ? d.originalPricePaisa / 100 : "", startDate: d.startDate || "", endDate: d.endDate || "", isActive: d.isActive === 1, isFeatured: d.isFeatured === 1, sortOrder: d.sortOrder, items: (d.items || []).map((i: any) => ({ name: i.name, quantity: i.quantity, unitPriceRupees: i.unitPricePaisa / 100 })) }); };
  const save = async () => {
    const res = await fetch("/api/admin/deals", { method: editing === "new" ? "POST" : "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, id: editing === "new" ? undefined : editing }) });
    const data = await res.json();
    if (!res.ok) { alert(data.error || "Save failed"); return; }
    setEditing(null); load();
  };
  const del = async (id: number) => { if (!confirm("Delete this deal?")) return; await fetch(`/api/admin/deals?id=${id}`, { method: "DELETE" }); load(); };

  if (loading) return <ZupiLoader />;
  return (
    <div className="mx-auto max-w-4xl p-4 md:p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-brand-ink">Deals & Combos</h1>
        <button onClick={openNew} className="flex items-center gap-1.5 rounded-full bg-brand-red px-4 py-2.5 text-sm font-bold text-white"><Plus className="h-4 w-4" /> Add Deal</button>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {deals.map(d => (
          <div key={d.id} className="rounded-3xl bg-white p-4 shadow-sm border border-gray-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={d.imageUrl || "https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=600&q=80"} alt={d.name} className="h-32 w-full rounded-2xl object-cover" />
            <p className="mt-2 font-bold">{d.name}</p>
            <p className="text-sm text-brand-red font-black">{formatPKR(d.dealPricePaisa)}{d.originalPricePaisa ? <span className="ml-2 text-xs text-gray-400 line-through">{formatPKR(d.originalPricePaisa)}</span> : null}</p>
            <p className="text-xs text-gray-500">{d.items?.length || 0} item(s) · {d.isActive === 1 ? "Active" : "Inactive"}</p>
            <div className="mt-2 flex gap-1">
              <button onClick={() => openEdit(d)} className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-bold">Edit</button>
              <button onClick={() => del(d.id)} className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-bold text-red-500">Delete</button>
            </div>
          </div>
        ))}
      </div>
      {editing && form && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 md:items-center" onClick={() => setEditing(null)}>
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 md:rounded-3xl" onClick={e => e.stopPropagation()}>
            <h2 className="font-black">{editing === "new" ? "Add Deal" : "Edit Deal"}</h2>
            <div className="mt-4 space-y-3">
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Deal name *" className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm" />
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Description" rows={2} className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm" />
              <input value={form.imageUrl} onChange={e => setForm({ ...form, imageUrl: e.target.value })} placeholder="Image URL" className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <input type="number" value={form.dealPriceRupees} onChange={e => setForm({ ...form, dealPriceRupees: e.target.value })} placeholder="Deal price (Rs.) *" className="rounded-xl border border-gray-200 px-4 py-3 text-sm" />
                <input type="number" value={form.originalPriceRupees} onChange={e => setForm({ ...form, originalPriceRupees: e.target.value })} placeholder="Original price" className="rounded-xl border border-gray-200 px-4 py-3 text-sm" />
                <input type="date" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} className="rounded-xl border border-gray-200 px-4 py-3 text-sm" />
                <input type="date" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} className="rounded-xl border border-gray-200 px-4 py-3 text-sm" />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-500">Included items</p>
                {form.items.map((it: any, i: number) => (
                  <div key={i} className="mt-2 flex gap-2">
                    <input value={it.name} onChange={e => { const items = [...form.items]; items[i].name = e.target.value; setForm({ ...form, items }); }} placeholder="Item name" className="flex-1 rounded-xl border border-gray-200 px-3 py-2.5 text-sm" />
                    <input type="number" value={it.quantity} onChange={e => { const items = [...form.items]; items[i].quantity = Number(e.target.value); setForm({ ...form, items }); }} className="w-20 rounded-xl border border-gray-200 px-3 py-2.5 text-sm" />
                    <input type="number" value={it.unitPriceRupees} onChange={e => { const items = [...form.items]; items[i].unitPriceRupees = Number(e.target.value); setForm({ ...form, items }); }} placeholder="Rs." className="w-24 rounded-xl border border-gray-200 px-3 py-2.5 text-sm" />
                    <button onClick={() => setForm({ ...form, items: form.items.filter((_: any, j: number) => j !== i) })} className="rounded-xl bg-red-50 px-3 text-red-500">✕</button>
                  </div>
                ))}
                <button onClick={() => setForm({ ...form, items: [...form.items, { name: "", quantity: 1, unitPriceRupees: 0 }] })} className="mt-2 rounded-full bg-gray-100 px-4 py-2 text-xs font-bold">+ Add Item</button>
              </div>
              <div className="flex gap-4 text-sm font-semibold">
                <label className="flex items-center gap-2"><input type="checkbox" checked={form.isActive} onChange={e => setForm({ ...form, isActive: e.target.checked })} /> Active</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={form.isFeatured} onChange={e => setForm({ ...form, isFeatured: e.target.checked })} /> Featured</label>
              </div>
              <div className="flex gap-2"><button onClick={async () => { setSaving(true); try { await save(); } finally { setSaving(false); } }} disabled={saving} className="flex-1 rounded-full bg-brand-red py-3 text-sm font-bold text-white disabled:opacity-70">{saving ? <span className="flex items-center justify-center gap-2"><ButtonSpinner /> Saving…</span> : "Save Deal"}</button><button onClick={() => setEditing(null)} className="rounded-full bg-gray-100 px-5 py-3 text-sm font-bold">Cancel</button></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

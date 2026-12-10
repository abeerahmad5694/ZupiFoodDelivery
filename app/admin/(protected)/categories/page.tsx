"use client";
import { useEffect, useState } from "react";
import { ZupiLoader, ButtonSpinner } from "@/components/ui/spinner";
import { Plus, Pencil, Trash2 } from "lucide-react";

export default function AdminCategoriesPage() {
  const [cats, setCats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>(null);

  const load = () => fetch("/api/admin/categories").then(r => r.json()).then(d => { setCats(d.categories || []); setLoading(false); });
  useEffect(() => { load(); }, []);
  const openNew = () => { setEditing("new"); setForm({ name: "", description: "", imageUrl: "", sortOrder: 0, isActive: true }); };
  const openEdit = (c: any) => { setEditing(c.id); setForm({ name: c.name, description: c.description, imageUrl: c.imageUrl, sortOrder: c.sortOrder, isActive: c.isActive === 1 }); };
  const save = async () => {
    const res = await fetch("/api/admin/categories", { method: editing === "new" ? "POST" : "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, id: editing === "new" ? undefined : editing }) });
    const data = await res.json();
    if (!res.ok) { alert(data.error || "Save failed"); return; }
    setEditing(null); load();
  };
  const del = async (id: number) => { if (!confirm("Delete this category?")) return; await fetch(`/api/admin/categories?id=${id}`, { method: "DELETE" }); load(); };

  if (loading) return <ZupiLoader />;
  return (
    <div className="mx-auto max-w-3xl p-4 md:p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-brand-ink">Categories</h1>
        <button onClick={openNew} className="flex items-center gap-1.5 rounded-full bg-brand-red px-4 py-2.5 text-sm font-bold text-white"><Plus className="h-4 w-4" /> Add</button>
      </div>
      <div className="mt-4 space-y-3">
        {cats.map(c => (
          <div key={c.id} className="flex items-center gap-3 rounded-3xl bg-white p-3 shadow-sm border border-gray-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.imageUrl || "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=200&q=80"} alt={c.name} className="h-12 w-12 rounded-full object-cover" />
            <div className="flex-1"><p className="font-bold">{c.name}</p><p className="text-xs text-gray-500">{c.isActive === 1 ? "Active" : "Hidden"} · Order {c.sortOrder}</p></div>
            <button onClick={() => openEdit(c)} className="rounded-full bg-gray-100 p-2.5"><Pencil className="h-4 w-4" /></button>
            <button onClick={() => del(c.id)} className="rounded-full bg-red-50 p-2.5 text-red-500"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
      {editing && form && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 md:items-center" onClick={() => setEditing(null)}>
          <div className="w-full max-w-md rounded-t-3xl bg-white p-5 md:rounded-3xl" onClick={e => e.stopPropagation()}>
            <h2 className="font-black">{editing === "new" ? "Add Category" : "Edit Category"}</h2>
            <div className="mt-4 space-y-3">
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Name *" className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm" />
              <input value={form.imageUrl} onChange={e => setForm({ ...form, imageUrl: e.target.value })} placeholder="Image URL" className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm" />
              <input value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Description" className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm" />
              <input type="number" value={form.sortOrder} onChange={e => setForm({ ...form, sortOrder: e.target.value })} placeholder="Sort order" className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm" />
              <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={form.isActive} onChange={e => setForm({ ...form, isActive: e.target.checked })} /> Active</label>
              <div className="flex gap-2"><button onClick={async () => { setSaving(true); try { await save(); } finally { setSaving(false); } }} disabled={saving} className="flex-1 rounded-full bg-brand-red py-3 text-sm font-bold text-white disabled:opacity-70">{saving ? <span className="flex items-center justify-center gap-2"><ButtonSpinner /> Saving…</span> : "Save"}</button><button onClick={() => setEditing(null)} className="rounded-full bg-gray-100 px-5 py-3 text-sm font-bold">Cancel</button></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

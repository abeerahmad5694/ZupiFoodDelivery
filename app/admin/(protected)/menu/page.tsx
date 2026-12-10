"use client";
import { useEffect, useState } from "react";
import { ZupiLoader, ButtonSpinner } from "@/components/ui/spinner";
import { Plus, Pencil, Trash2, Copy } from "lucide-react";
import { formatPKR } from "@/lib/utils";

type Size = { name: string; priceRupees: number };
type Addon = { name: string; priceRupees: number };

export default function AdminMenuPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [cats, setCats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>(null);

  const load = () => Promise.all([
    fetch("/api/admin/products").then(r => r.json()),
    fetch("/api/admin/categories").then(r => r.json()),
  ]).then(([p, c]) => { setProducts(p.products || []); setCats(c.categories || []); setLoading(false); });

  useEffect(() => { load(); }, []);

  const openNew = () => {
    setEditing("new");
    setForm({ name: "", description: "", imageUrl: "", categoryId: cats[0]?.id || "", basePriceRupees: "", promoPriceRupees: "", isAvailable: true, isFeatured: false, isOutOfStock: false, sortOrder: 0, availableFrom: "", availableTo: "", sizes: [] as Size[], addons: [] as Addon[] });
  };
  const openEdit = (p: any) => {
    setEditing(p.id);
    setForm({
      name: p.name, description: p.description, imageUrl: p.imageUrl, categoryId: p.categoryId || "",
      basePriceRupees: (p.basePricePaisa / 100).toString(), promoPriceRupees: p.promoPricePaisa ? (p.promoPricePaisa / 100).toString() : "",
      isAvailable: p.isAvailable === 1, isFeatured: p.isFeatured === 1, isOutOfStock: p.isOutOfStock === 1,
      sortOrder: p.sortOrder, availableFrom: p.availableFrom || "", availableTo: p.availableTo || "",
      sizes: (p.sizes || []).map((s: any) => ({ name: s.name, priceRupees: s.pricePaisa / 100 })),
      addons: (p.addons || []).map((a: any) => ({ name: a.name, priceRupees: a.pricePaisa / 100 })),
    });
  };
  const save = async () => {
    const payload = { ...form, id: editing === "new" ? undefined : editing };
    const res = await fetch("/api/admin/products", { method: editing === "new" ? "POST" : "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const data = await res.json();
    if (!res.ok) { alert(data.error || "Save failed"); return; }
    setEditing(null); load();
  };
  const del = async (id: number) => { if (!confirm("Delete this product?")) return; await fetch(`/api/admin/products?id=${id}`, { method: "DELETE" }); load(); };
  const duplicate = async (p: any) => {
    const payload = { name: p.name + " (Copy)", description: p.description, imageUrl: p.imageUrl, categoryId: p.categoryId, basePriceRupees: p.basePricePaisa / 100, promoPriceRupees: p.promoPricePaisa ? p.promoPricePaisa / 100 : "", isAvailable: p.isAvailable === 1, isFeatured: false, isOutOfStock: false, sortOrder: p.sortOrder, sizes: (p.sizes || []).map((s: any) => ({ name: s.name, priceRupees: s.pricePaisa / 100 })), addons: (p.addons || []).map((a: any) => ({ name: a.name, priceRupees: a.pricePaisa / 100 })) };
    await fetch("/api/admin/products", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    load();
  };
  const uploadImage = async (file: File) => {
    const reader = new FileReader();
    reader.onload = async () => {
      const res = await fetch("/api/admin/upload", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ dataUrl: reader.result }) });
      const data = await res.json();
      if (data.ok) setForm((f: any) => ({ ...f, imageUrl: data.url }));
      else alert(data.error || "Upload failed");
    };
    reader.readAsDataURL(file);
  };

  if (loading) return <ZupiLoader />;

  return (
    <div className="mx-auto max-w-5xl p-4 md:p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-brand-ink">Menu / Products</h1>
        <button onClick={openNew} className="flex items-center gap-1.5 rounded-full bg-brand-red px-4 py-2.5 text-sm font-bold text-white"><Plus className="h-4 w-4" /> Add Product</button>
      </div>
      <div className="mt-4 space-y-3">
        {products.map(p => (
          <div key={p.id} className="flex items-center gap-3 rounded-3xl bg-white p-3 shadow-sm border border-gray-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.imageUrl || "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=200&q=80"} alt={p.name} className="h-14 w-14 rounded-2xl object-cover" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-bold text-brand-ink">{p.name}</p>
              <p className="text-xs text-gray-500">{formatPKR(p.promoPricePaisa || p.basePricePaisa)}{p.sizes?.length ? ` · ${p.sizes.length} size(s)` : ""}{p.isOutOfStock === 1 ? " · OUT OF STOCK" : ""}{p.isFeatured === 1 ? " · Featured" : ""}</p>
            </div>
            <div className="flex gap-1">
              <button onClick={() => openEdit(p)} className="rounded-full bg-gray-100 p-2.5" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
              <button onClick={() => duplicate(p)} className="rounded-full bg-gray-100 p-2.5" aria-label="Duplicate"><Copy className="h-4 w-4" /></button>
              <button onClick={() => del(p.id)} className="rounded-full bg-red-50 p-2.5 text-red-500" aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
      </div>

      {editing && form && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 md:items-center md:p-4" onClick={() => setEditing(null)}>
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white p-5 md:rounded-3xl" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-black">{editing === "new" ? "Add Product" : "Edit Product"}</h2>
            <div className="mt-4 space-y-4">
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Product name *" className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm" />
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Description" rows={2} className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm" />
              <div>
                <label className="mb-1 block text-xs font-bold text-gray-500">Image URL or upload</label>
                <input value={form.imageUrl} onChange={e => setForm({ ...form, imageUrl: e.target.value })} placeholder="https://..." className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm" />
                <input type="file" accept="image/*" onChange={e => e.target.files?.[0] && uploadImage(e.target.files[0])} className="mt-2 w-full text-sm" />
                {form.imageUrl && <img src={form.imageUrl} alt="" className="mt-2 h-32 w-full rounded-2xl object-cover" />}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })} className="rounded-xl border border-gray-200 px-4 py-3 text-sm">
                  <option value="">No category</option>
                  {cats.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <input type="number" value={form.basePriceRupees} onChange={e => setForm({ ...form, basePriceRupees: e.target.value })} placeholder="Price (Rs.) *" className="rounded-xl border border-gray-200 px-4 py-3 text-sm" />
                <input type="number" value={form.promoPriceRupees} onChange={e => setForm({ ...form, promoPriceRupees: e.target.value })} placeholder="Promo price (optional)" className="rounded-xl border border-gray-200 px-4 py-3 text-sm" />
                <input type="number" value={form.sortOrder} onChange={e => setForm({ ...form, sortOrder: e.target.value })} placeholder="Sort order" className="rounded-xl border border-gray-200 px-4 py-3 text-sm" />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-500">Sizes (unlimited)</p>
                {form.sizes.map((s: Size, i: number) => (
                  <div key={i} className="mt-2 flex gap-2">
                    <input value={s.name} onChange={e => { const sizes = [...form.sizes]; sizes[i].name = e.target.value; setForm({ ...form, sizes }); }} placeholder="Size name" className="flex-1 rounded-xl border border-gray-200 px-3 py-2.5 text-sm" />
                    <input type="number" value={s.priceRupees} onChange={e => { const sizes = [...form.sizes]; sizes[i].priceRupees = Number(e.target.value); setForm({ ...form, sizes }); }} placeholder="Rs." className="w-28 rounded-xl border border-gray-200 px-3 py-2.5 text-sm" />
                    <button onClick={() => setForm({ ...form, sizes: form.sizes.filter((_: any, j: number) => j !== i) })} className="rounded-xl bg-red-50 px-3 text-red-500">✕</button>
                  </div>
                ))}
                <button onClick={() => setForm({ ...form, sizes: [...form.sizes, { name: "", priceRupees: 0 }] })} className="mt-2 rounded-full bg-gray-100 px-4 py-2 text-xs font-bold">+ Add Size</button>
              </div>
              <div>
                <p className="text-xs font-bold text-gray-500">Extras / Add-ons</p>
                {form.addons.map((a: Addon, i: number) => (
                  <div key={i} className="mt-2 flex gap-2">
                    <input value={a.name} onChange={e => { const addons = [...form.addons]; addons[i].name = e.target.value; setForm({ ...form, addons }); }} placeholder="Extra name" className="flex-1 rounded-xl border border-gray-200 px-3 py-2.5 text-sm" />
                    <input type="number" value={a.priceRupees} onChange={e => { const addons = [...form.addons]; addons[i].priceRupees = Number(e.target.value); setForm({ ...form, addons }); }} placeholder="Rs." className="w-28 rounded-xl border border-gray-200 px-3 py-2.5 text-sm" />
                    <button onClick={() => setForm({ ...form, addons: form.addons.filter((_: any, j: number) => j !== i) })} className="rounded-xl bg-red-50 px-3 text-red-500">✕</button>
                  </div>
                ))}
                <button onClick={() => setForm({ ...form, addons: [...form.addons, { name: "", priceRupees: 0 }] })} className="mt-2 rounded-full bg-gray-100 px-4 py-2 text-xs font-bold">+ Add Extra</button>
              </div>
              <div className="flex flex-wrap gap-4 text-sm font-semibold">
                <label className="flex items-center gap-2"><input type="checkbox" checked={form.isAvailable} onChange={e => setForm({ ...form, isAvailable: e.target.checked })} /> Available</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={form.isFeatured} onChange={e => setForm({ ...form, isFeatured: e.target.checked })} /> Featured</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={form.isOutOfStock} onChange={e => setForm({ ...form, isOutOfStock: e.target.checked })} /> Out of stock</label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-bold text-gray-500">Available from</label><input type="time" value={form.availableFrom} onChange={e => setForm({ ...form, availableFrom: e.target.value })} className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm" /></div>
                <div><label className="text-xs font-bold text-gray-500">Available to</label><input type="time" value={form.availableTo} onChange={e => setForm({ ...form, availableTo: e.target.value })} className="w-full rounded-xl border border-gray-200 px-3 py-2.5 text-sm" /></div>
              </div>
              <div className="flex gap-2">
                <button onClick={async () => { setSaving(true); try { await save(); } finally { setSaving(false); } }} disabled={saving} className="flex-1 rounded-full bg-brand-red py-3.5 text-sm font-bold text-white disabled:opacity-70">{saving ? <span className="flex items-center justify-center gap-2"><ButtonSpinner /> Saving…</span> : "Save Product"}</button>
                <button onClick={() => setEditing(null)} className="rounded-full bg-gray-100 px-6 py-3.5 text-sm font-bold">Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

"use client";
import { useEffect, useState } from "react";
import { Loader2, Download } from "lucide-react";
import { formatPKR } from "@/lib/utils";

export default function AdminReportsPage() {
  const [range, setRange] = useState("daily");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const load = () => { setLoading(true); fetch(`/api/admin/reports?range=${range}`).then(r => r.json()).then(d => { setData(d); setLoading(false); }); };
  useEffect(() => { load(); }, [range]);
  const exportCsv = () => {
    if (!data) return;
    const rows = [["Date", "Orders", "Sales (PKR)"], ...data.days.map((d: any) => [d.date, d.orders, (d.sales / 100).toFixed(2)])];
    const csv = rows.map(r => r.join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a"); a.href = url; a.download = `zupi-report-${range}.csv`; a.click();
    URL.revokeObjectURL(url);
  };
  if (loading || !data) return <div className="flex justify-center pt-20"><Loader2 className="h-8 w-8 animate-spin text-brand-red" /></div>;
  const maxSales = Math.max(1, ...data.days.map((d: any) => d.sales));
  return (
    <div className="mx-auto max-w-5xl p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-black text-brand-ink">Reports</h1>
        <button onClick={exportCsv} className="flex items-center gap-1.5 rounded-full bg-brand-ink px-4 py-2.5 text-sm font-bold text-white"><Download className="h-4 w-4" /> Export CSV</button>
      </div>
      <div className="mt-4 flex gap-2">
        {["daily", "weekly", "monthly"].map(r => (
          <button key={r} onClick={() => setRange(r)} className={`rounded-full px-4 py-2 text-sm font-bold capitalize ${range === r ? "bg-brand-red text-white" : "bg-white border border-gray-200"}`}>{r}</button>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          ["Total Orders", data.totalOrders], ["Valid Orders", data.validOrders], ["Sales", formatPKR(data.sales)], ["Avg Order Value", formatPKR(data.avg)], ["Cancelled", data.cancelled],
        ].map(([label, v]) => (
          <div key={label as string} className="rounded-3xl bg-white p-4 shadow-sm border border-gray-100"><p className="text-xl font-black">{v}</p><p className="text-xs font-semibold text-gray-500">{label}</p></div>
        ))}
      </div>
      <div className="mt-4 rounded-3xl bg-white p-5 shadow-sm border border-gray-100">
        <h2 className="font-black">Sales (last 14 days)</h2>
        <div className="mt-3 space-y-2">
          {data.days.length === 0 && <p className="text-sm text-gray-400">No data.</p>}
          {data.days.map((d: any) => (
            <div key={d.date} className="flex items-center gap-3 text-sm">
              <span className="w-24 shrink-0 text-gray-500">{d.date}</span>
              <div className="h-5 flex-1 rounded-full bg-gray-100"><div className="h-5 rounded-full bg-brand-red" style={{ width: `${Math.max(4, (d.sales / maxSales) * 100)}%` }} /></div>
              <span className="w-28 shrink-0 text-right font-bold">{formatPKR(d.sales)}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-4 rounded-3xl bg-white p-5 shadow-sm border border-gray-100">
        <h2 className="font-black">Best-selling Items</h2>
        <div className="mt-3 space-y-2">
          {data.best.length === 0 && <p className="text-sm text-gray-400">No data.</p>}
          {data.best.map((b: any, i: number) => (
            <div key={i} className="flex justify-between text-sm"><span>{b.name}</span><span className="font-bold">{b.qty} × · {formatPKR(b.revenue)}</span></div>
          ))}
        </div>
      </div>
    </div>
  );
}

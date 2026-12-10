"use client";
import { useEffect, useState } from "react";
import { Loader2, Download, Printer } from "lucide-react";

export default function AdminQrPage() {
  const [url, setUrl] = useState("");
  const [qr, setQr] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const base = window.location.origin;
    setUrl(base);
    fetch(`/api/qr?url=${encodeURIComponent(base)}`).then(r => r.json()).then(d => { setQr(d.qr); setLoading(false); });
  }, []);
  const download = () => { const a = document.createElement("a"); a.href = qr; a.download = "zupi-qr.png"; a.click(); };
  const printPoster = () => {
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<html><head><title>Zupi QR Poster</title><style>body{font-family:Arial,sans-serif;text-align:center;padding:40px}h1{color:#E11D2E;font-size:42px;margin:0}img{width:320px;height:320px;margin:24px auto;display:block}.msg{font-size:22px;font-weight:bold}.free{color:#E11D2E;font-size:18px;font-weight:bold;margin-top:8px}</style></head><body><h1>Zupi</h1><p class="msg">SCAN TO ORDER</p><p class="free">ZUPI FREE DELIVERY</p><img src="${qr}"><p>Scan the QR code to order — FREE DELIVERY on every order!</p><script>window.onload=()=>window.print()<\/script></body></html>`);
    w.document.close();
  };
  if (loading) return <div className="flex justify-center pt-20"><Loader2 className="h-8 w-8 animate-spin text-brand-red" /></div>;
  return (
    <div className="mx-auto max-w-2xl p-4 md:p-6">
      <h1 className="text-2xl font-black text-brand-ink">QR Code</h1>
      <p className="text-sm text-gray-500">Print this poster and place it at your stall. Scanning opens the Zupi menu directly — no login needed.</p>
      <div className="mt-4 rounded-3xl bg-white p-6 text-center shadow-sm border border-gray-100">
        <p className="text-3xl font-black text-brand-red">Zupi</p>
        <p className="mt-1 text-sm font-bold">SCAN TO ORDER ZUPI FREE DELIVERY</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={qr} alt="Zupi QR Code" className="mx-auto mt-4 h-64 w-64 rounded-2xl border border-gray-100" />
        <p className="mt-3 break-all rounded-xl bg-gray-50 px-3 py-2 text-xs text-gray-500">{url}</p>
        <div className="mt-4 flex justify-center gap-2">
          <button onClick={download} className="flex items-center gap-1.5 rounded-full bg-brand-red px-5 py-3 text-sm font-bold text-white"><Download className="h-4 w-4" /> Download PNG</button>
          <button onClick={printPoster} className="flex items-center gap-1.5 rounded-full bg-brand-ink px-5 py-3 text-sm font-bold text-white"><Printer className="h-4 w-4" /> Print Poster</button>
        </div>
        <p className="mt-3 text-xs text-gray-400">The QR code stays valid as long as your website URL stays the same.</p>
      </div>
    </div>
  );
}

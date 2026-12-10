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
    w.document.write(`<html><head><title>Zupi QR Poster</title><style>body{font-family:Arial,sans-serif;text-align:center;padding:40px;background:#0D0D0D;color:#fff}h1{color:#FFC107;font-size:42px;margin:12px 0 0}.logo{width:160px;height:160px;object-fit:cover;border-radius:20px;border:4px solid #FFC107}.msg{font-size:22px;font-weight:bold;color:#fff}.free{color:#FF7A00;font-size:18px;font-weight:bold;margin-top:8px}.qr{width:320px;height:320px;margin:24px auto;display:block;background:#fff;padding:12px;border-radius:16px;border:3px solid #FFC107}.foot{color:#aaa;font-size:13px}</style></head><body><img class="logo" src="${location.origin}/zupi-logo.jpeg"><h1>ZUPI FAST FOOD</h1><p class="msg">SCAN TO ORDER</p><p class="free">ZUPI FREE DELIVERY</p><img class="qr" src="${qr}"><p class="foot">Scan the QR code to order — FREE DELIVERY on every order!</p><script>window.onload=()=>window.print()<\/script></body></html>`);
    w.document.close();
  };
  if (loading) return <div className="flex justify-center pt-20"><Loader2 className="h-8 w-8 animate-spin text-brand-red" /></div>;
  return (
    <div className="mx-auto max-w-2xl p-4 md:p-6">
      <h1 className="text-2xl font-black text-brand-ink">QR Code</h1>
      <p className="text-sm text-white/70">Print this poster and place it at your stall. Scanning opens the Zupi menu directly — no login needed.</p>
      <div className="mt-4 rounded-3xl bg-brand-ink p-6 text-center shadow-2xl border-2 border-brand-gold/50">
        <img src="/zupi-logo.jpeg" alt="Zupi" className="mx-auto h-28 w-28 rounded-2xl object-cover ring-2 ring-brand-gold" /><p className="mt-2 text-2xl font-black text-brand-gold">ZUPI FAST FOOD</p>
        <p className="mt-1 text-sm font-black text-white">SCAN TO ORDER ZUPI FREE DELIVERY</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={qr} alt="Zupi QR Code" className="mx-auto mt-4 h-64 w-64 rounded-2xl bg-white p-2 ring-2 ring-brand-gold" />
        <p className="mt-3 break-all rounded-xl bg-white/10 px-3 py-2 text-xs text-white/70">{url}</p>
        <div className="mt-4 flex justify-center gap-2">
          <button onClick={download} className="flex items-center gap-1.5 rounded-full bg-brand-red px-5 py-3 text-sm font-bold text-white"><Download className="h-4 w-4" /> Download PNG</button>
          <button onClick={printPoster} className="flex items-center gap-1.5 rounded-full bg-brand-ink px-5 py-3 text-sm font-bold text-white"><Printer className="h-4 w-4" /> Print Poster</button>
        </div>
        <p className="mt-3 text-xs text-white/50">The QR code stays valid as long as your website URL stays the same.</p>
      </div>
    </div>
  );
}

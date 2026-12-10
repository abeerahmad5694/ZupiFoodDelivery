"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ZupiLogo } from "@/components/logo";
import { ButtonSpinner } from "@/components/ui/spinner";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const login = async () => {
    setError(""); setLoading(true);
    try {
      const res = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, password }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed.");
      router.push(data.mustChangePassword ? "/admin/settings?change=1" : "/admin");
      router.refresh();
    } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-ink via-[#1a0505] to-brand-darkred px-4">
      <div className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-2xl ring-2 ring-brand-gold/50">
        <div className="flex justify-center"><ZupiLogo size={56} /></div>
        <h1 className="mt-4 text-center text-xl font-black text-brand-ink">Admin Login</h1>
        <p className="text-center text-xs font-black tracking-widest text-brand-red">ZUPI FAST FOOD — OWNER PANEL</p>
        <div className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500">Username</label>
            <input value={username} onChange={e => setUsername(e.target.value)} className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-brand-red" onKeyDown={e => e.key === "Enter" && login()} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500">Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-brand-red" onKeyDown={e => e.key === "Enter" && login()} />
          </div>
          {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">{error}</p>}
          <button onClick={login} disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-red py-3.5 text-sm font-bold text-white shadow-lg shadow-red-200 disabled:opacity-60">{loading ? <><ButtonSpinner className="h-4 w-4" /> Checking…</> : "Login"}</button>
          <a href="/" className="block text-center text-xs font-semibold text-gray-400 underline">Back to store</a>
        </div>
      </div>
    </div>
  );
}

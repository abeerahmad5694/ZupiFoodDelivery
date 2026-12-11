"use client";
import { useEffect, useRef, useState } from "react";

// Polls for new orders every 5s, plays sound + browser notification + shows alert banner.
export function OrderPoller({ children }: { children: React.ReactNode }) {
  const [pending, setPending] = useState(0);
  const [alert, setAlert] = useState<string | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [volume, setVolume] = useState(0.7);
  const [audioReady, setAudioReady] = useState(false);
  const [notifPerm, setNotifPerm] = useState<string>(() =>
    typeof window !== "undefined" && "Notification" in window ? Notification.permission : "unsupported"
  );
  const [notifDismissed, setNotifDismissed] = useState(false);
  const lastId = useRef<number | null>(null);
  useEffect(() => {
    try { if (localStorage.getItem("zupi_notif_dismissed") === "1") setNotifDismissed(true); } catch {}
  }, []);
  const audioRef = useRef<AudioContext | null>(null);

  const playSound = () => {
    if (!soundOn) return;
    try {
      if (!audioRef.current) audioRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      const ctx = audioRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.frequency.value = 880; gain.gain.value = volume;
      osc.start(); osc.stop(ctx.currentTime + 0.35);
      const osc2 = ctx.createOscillator(); const g2 = ctx.createGain();
      osc2.connect(g2); g2.connect(ctx.destination);
      osc2.frequency.value = 1174; g2.gain.value = volume;
      osc2.start(ctx.currentTime + 0.4); osc2.stop(ctx.currentTime + 0.75);
    } catch {}
  };

  const notify = (title: string, body: string) => {
    if ("Notification" in window && Notification.permission === "granted") {
      try { new Notification(title, { body, tag: "zupi-new-order", icon: "/icons/icon-192.png" }); } catch {}
    }
  };

  useEffect(() => {
    let alive = true;
    const poll = async () => {
      try {
        const res = await fetch("/api/admin/orders/poll");
        if (!res.ok) return;
        const data = await res.json();
        if (!alive) return;
        setPending(data.pending || 0);
        const latest = data.latest;
        if (latest) {
          if (lastId.current === null) lastId.current = latest.id;
          else if (latest.id > lastId.current) {
            lastId.current = latest.id;
            setAlert(`New order ${latest.orderNumber} — ${latest.phone}`);
            playSound();
            notify("Zupi: New Order!", `${latest.orderNumber} from ${latest.phone}`);
            setTimeout(() => setAlert(null), 8000);
          }
        }
      } catch {}
    };
    const onVisible = () => { if (document.visibilityState === "visible") poll(); };
    document.addEventListener("visibilitychange", onVisible);
    poll();
    const t = setInterval(poll, 5000);
    return () => { alive = false; clearInterval(t); document.removeEventListener("visibilitychange", onVisible); };
  }, [soundOn, volume]);

  // Subscribe this device to web-push so new orders alert even when the app is closed.
  const subscribePush = async () => {
    try {
      if (!("serviceWorker" in navigator) || !("Notification" in window)) return;
      if (Notification.permission !== "granted") return;
      const reg = await navigator.serviceWorker.ready;
      const keyRes = await fetch("/api/admin/push/key").then(r => r.json()).catch(() => null);
      if (!keyRes || !keyRes.publicKey) return;
      const u8 = Uint8Array.from(atob(keyRes.publicKey.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: u8.buffer as ArrayBuffer,
      });
      await fetch("/api/admin/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscription: sub.toJSON() }),
      });
    } catch {}
  };

  // If notifications are already granted, keep the device subscribed (idempotent).
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "granted") subscribePush();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const enableNotifications = async () => {
    try {
      const p = await Notification.requestPermission();
      setNotifPerm(p);
      if (p === "granted") subscribePush();
    } catch {}
  };

  const enableSound = () => {
    try {
      if (!audioRef.current) audioRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioRef.current.resume();
      setAudioReady(true);
      playSound();
    } catch {}
    if ("Notification" in window && Notification.permission === "default") Notification.requestPermission();
  };

  return (
    <div>
      {alert && (
        <div className="sticky top-0 z-30 bg-brand-red px-4 py-3 text-center text-sm font-bold text-white shadow-lg">
          🔔 {alert}
        </div>
      )}
      {notifPerm === "default" && !notifDismissed && (
        <div className="flex flex-wrap items-center justify-center gap-2 border-b border-amber-100 bg-amber-50 px-4 py-2 text-center text-xs font-bold text-amber-900">
          🔔 Get an instant browser alert the moment an order arrives.
          <button onClick={enableNotifications} className="rounded-full bg-brand-ink px-3 py-1 text-[11px] font-black text-white">Enable notifications</button>
          <button onClick={() => { setNotifDismissed(true); try { localStorage.setItem("zupi_notif_dismissed", "1"); } catch {} }} className="text-[11px] font-semibold text-amber-700 underline">Not now</button>
        </div>
      )}
      {notifPerm === "denied" && (
        <div className="px-4 py-1.5 text-center text-[11px] font-semibold text-gray-400">
          Browser notifications are blocked — allow them in your browser&apos;s site settings to get new-order alerts.
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2 border-b border-gray-100 bg-white px-4 py-2 text-xs">
        <span className="font-bold text-gray-500">Notifications:</span>
        {!audioReady ? (
          <button onClick={enableSound} className="rounded-full bg-green-600 px-3 py-1.5 font-bold text-white">🔊 Enable Sound</button>
        ) : (
          <span className="font-bold text-green-600">Sound enabled ✓</span>
        )}
        <label className="flex items-center gap-1 font-semibold text-gray-500">
          <input type="checkbox" checked={soundOn} onChange={e => setSoundOn(e.target.checked)} /> Sound
        </label>
        <label className="flex items-center gap-1 font-semibold text-gray-500">
          Volume <input type="range" min={0} max={1} step={0.1} value={volume} onChange={e => setVolume(Number(e.target.value))} className="w-20" />
        </label>
        <button onClick={playSound} className="rounded-full border border-gray-200 px-3 py-1.5 font-bold">Test</button>
        <span className="ml-auto font-bold text-gray-400">Pending: {pending}</span>
      </div>
      {children}
    </div>
  );
}

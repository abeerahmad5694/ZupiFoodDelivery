"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Download, X, Share, Plus } from "lucide-react";

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

const DISMISS_KEY = "zupi_install_dismissed_v1";

/**
 * Registers the service worker and shows a friendly
 * "Install Zupi app" banner (Android/desktop) or
 * iOS Add-to-Home-Screen instructions.
 */
export function PwaSetup() {
  const pathname = usePathname();
  const [deferred, setDeferred] = useState<BIPEvent | null>(null);
  const [show, setShow] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [installed, setInstalled] = useState(false);

  // Register service worker
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  // Capture install prompt + detect iOS / already-installed
  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BIPEvent);
      const dismissed = localStorage.getItem(DISMISS_KEY);
      if (!dismissed) setTimeout(() => setShow(true), 1800);
    };
    const onInstalled = () => {
      setInstalled(true);
      setShow(false);
      localStorage.setItem(DISMISS_KEY, "1");
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);

    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !("standalone" in navigator && (navigator as any).standalone);
    const standalone = window.matchMedia("(display-mode: standalone)").matches || (navigator as any).standalone === true;
    setIsIOS(ios && !standalone);
    setInstalled(standalone);
    if (ios && !standalone && !localStorage.getItem(DISMISS_KEY)) {
      setTimeout(() => setShow(true), 2500);
    }
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const dismiss = () => {
    setShow(false);
    localStorage.setItem(DISMISS_KEY, "1");
  };

  const install = async () => {
    if (!deferred) return;
    await deferred.prompt();
    const choice = await deferred.userChoice;
    if (choice.outcome === "accepted") setInstalled(true);
    setShow(false);
    setDeferred(null);
  };

  // Admin has its own install button + manifest — never show the customer banner there.
  if (pathname?.startsWith("/admin")) return null;
  if (!show || installed) return null;

  return (
    <div className="fixed inset-x-0 bottom-16 z-50 mx-auto w-[calc(100%-2rem)] max-w-md rounded-3xl border-2 border-brand-gold/50 bg-brand-ink p-4 text-white shadow-2xl md:bottom-6">
      <button onClick={dismiss} aria-label="Dismiss" className="absolute right-3 top-3 rounded-full bg-white/10 p-1.5 text-white/70 hover:bg-white/20">
        <X className="h-4 w-4" />
      </button>
      <div className="flex items-start gap-3 pr-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons/icon-192.png" alt="" className="h-12 w-12 shrink-0 rounded-2xl" />
        <div className="min-w-0">
          <p className="text-sm font-black text-brand-gold">Install Zupi app</p>
          {isIOS ? (
            <p className="mt-1 text-xs leading-relaxed text-white/80">
              Tap <Share className="inline h-3.5 w-3.5" /> <b>Share</b>, then <Plus className="inline h-3.5 w-3.5" /> <b>Add to Home Screen</b> — order next time straight from the icon.
            </p>
          ) : (
            <p className="mt-1 text-xs leading-relaxed text-white/80">
              Add Zupi to your home screen — open your next order like a real app.
            </p>
          )}
        </div>
      </div>
      {!isIOS && deferred && (
        <button onClick={install} className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-brand-red to-brand-flame py-3 text-sm font-black text-white ring-1 ring-brand-gold/50 active:scale-95">
          <Download className="h-4 w-4" /> Install App
        </button>
      )}
    </div>
  );
}

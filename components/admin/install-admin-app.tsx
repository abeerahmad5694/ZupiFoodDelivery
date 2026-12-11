"use client";
import { useEffect, useState } from "react";
import { Download, Check, Smartphone } from "lucide-react";

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/**
 * "Download Admin App" — installs the site as a standalone Zupi Admin app
 * (own icon + start URL /admin) so the owner never has to search for the
 * login page again. 100% native browser install — no store, no paid service.
 */
export function InstallAdminApp({ compact = false }: { compact?: boolean }) {
  const [deferred, setDeferred] = useState<BIPEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSHint, setShowIOSHint] = useState(false);

  useEffect(() => {
    const onPrompt = (e: Event) => { e.preventDefault(); setDeferred(e as BIPEvent); };
    const onInstalled = () => setInstalled(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);

    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as any).standalone === true;
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    setInstalled(standalone);
    setIsIOS(ios && !standalone);

    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const install = async () => {
    if (isIOS) { setShowIOSHint((v) => !v); return; }
    if (deferred) {
      await deferred.prompt();
      const choice = await deferred.userChoice;
      if (choice.outcome === "accepted") setInstalled(true);
      setDeferred(null);
    } else {
      // Prompt not available (yet) — show how to install from the browser menu
      setShowIOSHint((v) => !v);
    }
  };

  if (installed) {
    return (
      <span className={`flex items-center gap-1.5 text-xs font-bold text-green-600 ${compact ? "" : "px-3 py-2"}`}>
        <Check className="h-4 w-4" /> Admin app installed
      </span>
    );
  }

  if (compact) {
    return (
      <div className="relative">
        <button
          onClick={install}
          title="Install Admin App"
          aria-label="Install Admin App"
          className="rounded-full bg-brand-ink p-2 text-white active:scale-95"
        >
          <Download className="h-4 w-4" />
        </button>
        {showIOSHint && (
          <div className="absolute right-0 top-10 z-50 w-56 rounded-2xl border border-gray-200 bg-white p-3 text-xs font-semibold text-gray-600 shadow-xl">
            {isIOS
              ? "Tap Share → Add to Home Screen to install the Zupi Admin app."
              : "Open your browser menu (⋮) → “Install app” / “Add to Home screen”."}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="px-3 pb-2">
      <button
        onClick={install}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-brand-gold/60 bg-brand-ink px-3 py-2.5 text-xs font-black text-brand-gold active:scale-95"
      >
        <Download className="h-4 w-4" /> Download Admin App
      </button>
      {showIOSHint && (
        <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-snug font-semibold text-gray-500">
          <Smartphone className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {isIOS
            ? "Tap Share → Add to Home Screen."
            : "Use your browser menu → Install app / Add to Home screen."}
        </p>
      )}
    </div>
  );
}

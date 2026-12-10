"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Slim branded progress bar at the very top for EVERY navigation
 * (header links, bottom nav, category chips, product cards, sidebar,
 * programmatic router.push via the "zupi:navigate" event).
 * Clicks feel instant; slow responses visibly progress instead of hanging.
 */
export function NavProgress() {
  const pathname = usePathname();
  const barRef = useRef<HTMLDivElement>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const failTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const started = useRef(false);
  const pathRef = useRef(pathname);
  pathRef.current = pathname;

  const show = () => {
    const el = barRef.current;
    if (!el) return;
    if (hideTimer.current) clearTimeout(hideTimer.current);
    if (failTimer.current) clearTimeout(failTimer.current);
    started.current = true;
    el.style.transition = "none";
    el.style.opacity = "1";
    el.style.width = "0%";
    void el.offsetWidth; // reflow so the animation restarts
    el.style.transition = "width 0.45s cubic-bezier(0.2,0.8,0.3,1)";
    el.style.width = "70%";
    // safety: never leave the bar stuck if navigation stalls
    failTimer.current = setTimeout(() => complete(), 2500);
  };

  const complete = () => {
    const el = barRef.current;
    if (!el || !started.current) return;
    if (failTimer.current) clearTimeout(failTimer.current);
    el.style.transition = "width 0.25s ease, opacity 0.35s ease 0.25s";
    el.style.width = "100%";
    hideTimer.current = setTimeout(() => {
      el.style.opacity = "0";
      started.current = false;
    }, 400);
  };

  // Intercept clicks on internal links → show bar
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const a = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const href = a.getAttribute("href") || "";
      if (!href.startsWith("/") || href.startsWith("//")) return; // external / wa.me etc.
      const path = href.split("#")[0].split("?")[0];
      if (path === pathRef.current) return; // same page — no navigation
      show();
    };
    const onNavigateEvent = () => show(); // programmatic router.push()
    document.addEventListener("click", onClick, true);
    window.addEventListener("zupi:navigate", onNavigateEvent);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("zupi:navigate", onNavigateEvent);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Navigation arrived → finish the bar
  useEffect(() => {
    complete();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <div
      ref={barRef}
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-[100] h-[3px] bg-gradient-to-r from-brand-red via-brand-orange to-brand-gold opacity-0"
      style={{ width: "0%" }}
    />
  );
}

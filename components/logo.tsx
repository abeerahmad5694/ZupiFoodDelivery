import Image from "next/image";

export function ZupiLogo({ size = 40, showText = true }: { size?: number; showText?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        className="relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-2xl shadow-lg"
        style={{ width: size, height: size, background: "linear-gradient(135deg,#E11D2E 0%,#FF7A00 55%,#FFC107 100%)" }}
        aria-label="Zupi logo"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/zupi-logo.jpeg" alt="Zupi" className="h-full w-full object-cover" />
      </span>
      {showText && (
        <span className="leading-none">
          <span className="block text-xl font-black tracking-tight text-brand-ink">Zupi</span>
          <span className="block text-[10px] font-black tracking-widest text-brand-red">FAST FOOD · FREE DELIVERY</span>
        </span>
      )}
    </span>
  );
}

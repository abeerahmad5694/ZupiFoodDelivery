export function ZupiLogo({ size = 40, showText = true }: { size?: number; showText?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span
        className="inline-flex items-center justify-center rounded-2xl text-white font-black shadow-lg shadow-red-200"
        style={{ width: size, height: size, background: "linear-gradient(135deg,#E11D2E 0%,#FF7A00 100%)", fontSize: size * 0.55 }}
        aria-label="Zupi logo"
      >
        Z
      </span>
      {showText && (
        <span className="leading-none">
          <span className="block text-xl font-black tracking-tight text-brand-ink">Zupi</span>
          <span className="block text-[10px] font-bold tracking-widest text-brand-red">FREE DELIVERY</span>
        </span>
      )}
    </span>
  );
}

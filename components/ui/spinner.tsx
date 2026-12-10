/**
 * Zupi loading UI — simple, branded, satisfying.
 * - ButtonSpinner: crisp arc that inherits the button's own text color
 * - ZupiLoader: breathing Z mark + a gradient bar that slides like real
 *   progress (feels like movement, not a hanging page)
 */

export function ButtonSpinner({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      className={`animate-spin [animation-duration:0.7s] ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3.5" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

export function ZupiLoader({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12" role="status" aria-label="Loading">
      <span
        className="inline-flex h-14 w-14 animate-[zupiBreathe_1.5s_ease-in-out_infinite] items-center justify-center rounded-2xl text-2xl font-black text-white shadow-lg shadow-red-200"
        style={{ background: "linear-gradient(135deg,#E11D2E 0%,#FF7A00 55%,#FFC107 100%)" }}
        aria-hidden="true"
      >
        Z
      </span>
      <div className="h-1.5 w-32 overflow-hidden rounded-full bg-gray-200" aria-hidden="true">
        <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-brand-red via-brand-orange to-brand-gold animate-[zupiSlide_1.1s_ease-in-out_infinite]" />
      </div>
      {label && <p className="text-xs font-bold tracking-wide text-gray-400">{label}</p>}
      <span className="sr-only">Loading…</span>
    </div>
  );
}

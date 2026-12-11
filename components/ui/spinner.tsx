/**
 * Zupi loading UI — simple, branded, satisfying.
 * - ButtonSpinner: crisp arc that inherits the button's own text color
 * - ZupiLoader: a flat hand-drawn courier walking with a Zupi food bag,
 *   speed lines streaming, ground dashing under his feet — prominent,
 *   playful, and clearly not a generic spinner.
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

/** Flat vector courier walking right with a gold Zupi bag. All CSS-driven. */
function CourierWalk({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 130"
      className={`h-auto ${className}`}
      role="img"
      aria-label="Zupi courier delivering your order"
    >
      {/* speed lines streaming behind */}
      <g stroke="#FF7A00" strokeWidth="5" strokeLinecap="round" opacity="0.55">
        <line x1="16" y1="44" x2="48" y2="44" className="animate-[zupiZip_0.9s_linear_infinite]" />
        <line x1="8" y1="68" x2="36" y2="68" className="animate-[zupiZip_0.9s_linear_infinite] [animation-delay:0.3s]" />
        <line x1="18" y1="92" x2="42" y2="92" className="animate-[zupiZip_0.9s_linear_infinite] [animation-delay:0.6s]" />
      </g>

      {/* scrolling ground */}
      <line
        x1="34" y1="120" x2="186" y2="120"
        stroke="#E5E7EB" strokeWidth="4" strokeLinecap="round"
        strokeDasharray="12 10"
        className="[animation:zupiGround_0.45s_linear_infinite]"
      />

      {/* courier */}
      <g className="[animation:zupiBob_0.275s_ease-in-out_infinite_alternate]">
        {/* back leg */}
        <rect x="97" y="76" width="12" height="38" rx="6" fill="#4B5563"
          className="[animation:zupiStrideB_0.55s_ease-in-out_infinite_alternate] [transform-box:fill-box] [transform-origin:top_center]" />
        {/* front leg */}
        <rect x="105" y="76" width="12" height="38" rx="6" fill="#1F2937"
          className="[animation:zupiStrideA_0.55s_ease-in-out_infinite_alternate] [transform-box:fill-box] [transform-origin:top_center]" />
        {/* back arm */}
        <path d="M97 52 L88 68" stroke="#B8121F" strokeWidth="8" strokeLinecap="round"
          className="[animation:zupiStrideA_0.55s_ease-in-out_infinite_alternate] [transform-box:fill-box] [transform-origin:top_right]" />
        {/* torso */}
        <rect x="92" y="40" width="30" height="42" rx="10" fill="#E11D2E" />
        {/* head */}
        <circle cx="107" cy="28" r="13" fill="#FFD9B8" />
        {/* cap */}
        <path d="M94 24 a13 13 0 0 1 26 0 z" fill="#B8121F" />
        <rect x="117" y="21" width="15" height="5" rx="2.5" fill="#B8121F" />
        <circle cx="112" cy="29" r="1.8" fill="#141414" />
        {/* arm carrying the bag */}
        <path d="M116 50 L138 60" stroke="#E11D2E" strokeWidth="9" strokeLinecap="round" />
        {/* Zupi food bag */}
        <rect x="132" y="56" width="30" height="27" rx="5" fill="#FFC107" />
        <rect x="132" y="56" width="30" height="8" rx="4" fill="#FF7A00" />
        <text x="147" y="77" textAnchor="middle" fontSize="14" fontWeight="900" fill="#B8121F" fontFamily="Arial, sans-serif">Z</text>
      </g>
    </svg>
  );
}

export function ZupiLoader({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-10" role="status" aria-label="Loading">
      <CourierWalk className="w-48 sm:w-56" />
      <div className="h-1.5 w-40 overflow-hidden rounded-full bg-gray-200" aria-hidden="true">
        <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-brand-red via-brand-orange to-brand-gold animate-[zupiSlide_1.1s_ease-in-out_infinite]" />
      </div>
      <p className="text-xs font-bold tracking-wide text-gray-400">{label || "Loading…"}</p>
      <span className="sr-only">Loading…</span>
    </div>
  );
}

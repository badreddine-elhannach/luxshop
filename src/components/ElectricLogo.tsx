interface ElectricLogoProps {
  label?: string;
  size?: 'sm' | 'md';
  className?: string;
}

/**
 * Compact electric brand mark rendering the LuxShop wordmark in crisp white
 * framed by an animated red/white electric border arc.
 */
export function ElectricLogo({
  label = 'LuxShop',
  size = 'md',
  className = '',
}: ElectricLogoProps) {
  const isSmall = size === 'sm';

  return (
    <span
      className={`electric-logo-shell relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-lg p-[1.5px] whitespace-nowrap select-none ${className}`}
    >
      {/* Animated spinning electric conic arc */}
      <span
        aria-hidden="true"
        className="electric-logo-arc pointer-events-none absolute -inset-[120%]"
      />

      {/* Secondary soft electric pulse rim */}
      <span
        aria-hidden="true"
        className="electric-logo-arc-alt pointer-events-none absolute -inset-[120%] opacity-75"
      />

      {/* Inner dark obsidian plate keeping the brand name pure crisp white in both themes */}
      <span
        className={`relative z-10 inline-flex items-center gap-1.5 rounded-[6.5px] bg-zinc-950 font-display font-bold tracking-tight text-white shadow-[inset_0_0_12px_rgba(239,68,68,0.22)] ${
          isSmall ? 'px-2.5 py-1 text-sm' : 'px-3.5 py-1.5 text-lg leading-none'
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={`shrink-0 ${isSmall ? 'h-3.5 w-3.5' : 'h-4 w-4'}`}
        >
          <path
            d="M13.2 2.5L4.8 13.1h6.1l-1.1 8.4 8.4-10.6h-6.1l1.1-8.4z"
            className="fill-white stroke-red-400"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        </svg>
        <span className="electric-logo-text whitespace-nowrap text-white">
          {label}
        </span>
      </span>
    </span>
  );
}

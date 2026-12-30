import { useEffect, useMemo, useRef, useState } from 'react';

interface HoloMosaicProps {
  /** Base hex/rgba accent hue — defaults to vivid crimson red */
  color?: string;
  /** Seeded index so adjacent cards phase-shift naturally */
  seed?: number;
  /** Active hover coordinates (0..100%) controlled by parent card */
  pointerX?: number;
  pointerY?: number;
  isHovered?: boolean;
  /** Trigger pulse counter incremented on card click */
  waveKey?: number;
  waveX?: number;
  waveY?: number;
  className?: string;
}

/**
 * Lightweight, GPU-accelerated red holographic mosaic background tailored for
 * product cards (safe to render across 20+ cards simultaneously with zero WebGL
 * context limits). Splits light across shimmering red mosaic tiles with subtle
 * glitter facets, sweeping holo bands, and interactive click waves.
 */
export function HoloMosaic({
  seed = 1,
  pointerX = 50,
  pointerY = 35,
  isHovered = false,
  waveKey = 0,
  waveX = 50,
  waveY = 50,
  className = '',
}: HoloMosaicProps) {
  const [showWave, setShowWave] = useState(false);
  const waveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (waveKey <= 0) {
      return;
    }
    setShowWave(true);
    if (waveTimerRef.current !== null) {
      window.clearTimeout(waveTimerRef.current);
    }
    waveTimerRef.current = window.setTimeout(() => {
      setShowWave(false);
    }, 680);

    return () => {
      if (waveTimerRef.current !== null) {
        window.clearTimeout(waveTimerRef.current);
      }
    };
  }, [waveKey]);

  // Unique stagger offset per card so cards shimmer asynchronously
  const delaySec = -((seed * 1.37) % 7);

  // Subtle flip-in / facet angle tied to cursor position
  const sheenAngle = 115 + (pointerX - 50) * 0.45;
  const tileShiftX = (pointerX - 50) * 0.08;
  const tileShiftY = (pointerY - 50) * 0.08;

  // Deterministic glitter dots per card
  const glitterDots = useMemo(() => {
    return Array.from({ length: 10 }, (_, idx) => {
      const h1 = Math.sin(seed * 31.7 + idx * 12.9898) * 43758.5453;
      const h2 = Math.sin(seed * 17.3 + idx * 78.233) * 19432.1234;
      const rx = (h1 - Math.floor(h1)) * 92 + 4;
      const ry = (h2 - Math.floor(h2)) * 92 + 4;
      const d = ((idx * 0.45 + seed * 0.2) % 3.2).toFixed(2);
      const sz = idx % 3 === 0 ? 3 : 2;
      return { rx, ry, d, sz };
    });
  }, [seed]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[inherit] bg-transparent ${className}`}
    >
      {/* 1. Red holographic mosaic tile grid */}
      <div
        className="absolute inset-[-6px] transition-transform duration-300 ease-out"
        style={{
          transform: `translate(${tileShiftX}px, ${tileShiftY}px)`,
          backgroundImage: `
            linear-gradient(to right, rgba(220, 38, 38, 0.22) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(220, 38, 38, 0.22) 1px, transparent 1px),
            linear-gradient(135deg, rgba(239, 68, 68, 0.14) 0%, rgba(190, 18, 60, 0.06) 50%, rgba(251, 113, 133, 0.16) 100%)
          `,
          backgroundSize: '20px 20px, 20px 20px, 40px 40px',
          opacity: isHovered ? 0.92 : 0.62,
          transition: 'opacity 220ms ease, transform 240ms ease-out',
        }}
      />

      {/* 2. Alternating faceted diamond/checker prism tint */}
      <div
        className="holo-mosaic-grid absolute inset-0"
        style={{
          backgroundImage: `
            repeating-linear-gradient(
              45deg,
              rgba(239, 68, 68, 0.10) 0px,
              rgba(239, 68, 68, 0.10) 14px,
              transparent 14px,
              transparent 28px
            ),
            repeating-linear-gradient(
              -45deg,
              rgba(244, 63, 94, 0.08) 0px,
              rgba(244, 63, 94, 0.08) 14px,
              rgba(255, 110, 90, 0.04) 14px,
              rgba(255, 110, 90, 0.04) 28px
            )
          `,
          opacity: isHovered ? 0.85 : 0.55,
          transition: 'opacity 220ms ease',
        }}
      />

      {/* 3. Sweeping red holographic light band */}
      <div
        className="holo-mosaic-sweep absolute inset-[-40%]"
        style={{
          background: `linear-gradient(
            ${sheenAngle}deg,
            transparent 24%,
            rgba(239, 68, 68, 0.08) 38%,
            rgba(255, 90, 71, 0.28) 47%,
            rgba(251, 146, 60, 0.16) 51%,
            rgba(244, 63, 94, 0.24) 56%,
            transparent 70%
          )`,
          animationDelay: `${delaySec}s`,
        }}
      />

      {/* 4. Cursor-reactive holographic spotlight */}
      <div
        className="absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: isHovered ? 1 : 0.45,
          background: `radial-gradient(
            240px circle at ${pointerX}% ${pointerY}%,
            rgba(255, 82, 82, 0.28) 0%,
            rgba(220, 38, 38, 0.14) 38%,
            rgba(190, 18, 60, 0.04) 68%,
            transparent 100%
          )`,
        }}
      />

      {/* 5. Subtle metallic glitter facets */}
      {glitterDots.map((dot, idx) => (
        <span
          key={idx}
          className="holo-mosaic-glitter absolute rounded-full bg-rose-400/80 shadow-[0_0_6px_rgba(248,113,113,0.9)] dark:bg-red-300/90"
          style={{
            left: `${dot.rx}%`,
            top: `${dot.ry}%`,
            width: `${dot.sz}px`,
            height: `${dot.sz}px`,
            animationDelay: `-${dot.d}s`,
          }}
        />
      ))}

      {/* 6. Interactive click wave */}
      {showWave && (
        <span
          key={waveKey}
          className="holo-mosaic-wave pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-red-400/80 bg-red-500/15"
          style={{
            left: `${waveX}%`,
            top: `${waveY}%`,
          }}
        />
      )}
    </div>
  );
}

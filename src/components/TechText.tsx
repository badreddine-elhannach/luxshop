import { useCallback, useId, useRef, useState, type MouseEvent } from 'react';

interface TechTextProps {
  text: string;
  /** Font size in SVG viewBox units */
  fontSize?: number;
  /** Font weight */
  fontWeight?: number;
  /** Letter spacing */
  letterSpacing?: number;
  /** Radius of the cursor vector reveal mask in px */
  revealRadius?: number;
  className?: string;
}

/**
 * Interactive SVG Tech Text effect inspired by React Bits:
 * displays crisp solid typography that transforms into animated dashed vector
 * stroke paths under the cursor.
 */
export function TechText({
  text,
  fontSize = 72,
  fontWeight = 700,
  letterSpacing = -1.5,
  revealRadius = 110,
  className = '',
}: TechTextProps) {
  const uid = useId().replace(/:/g, '');
  const maskRevealId = `tech-reveal-${uid}`;
  const maskCutId = `tech-cut-${uid}`;

  const svgRef = useRef<SVGSVGElement | null>(null);
  const [cursor, setCursor] = useState({ x: 0, y: 0, active: false });

  // Generous viewBox width derived from text length so long category titles never clip
  const vbWidth = Math.max(760, Math.round(text.length * fontSize * 0.62 + 80));
  const vbHeight = Math.round(fontSize * 1.48);

  const handleMouseMove = useCallback(
    (event: MouseEvent<SVGSVGElement>) => {
      const svg = svgRef.current;
      if (!svg) {
        return;
      }
      const rect = svg.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        return;
      }
      const x = ((event.clientX - rect.left) / rect.width) * vbWidth;
      const y = ((event.clientY - rect.top) / rect.height) * vbHeight;
      setCursor({ x, y, active: true });
    },
    [vbWidth, vbHeight],
  );

  const handleMouseLeave = useCallback(() => {
    setCursor((prev) => (prev.active ? { ...prev, active: false } : prev));
  }, []);

  return (
    <h1 className={`mx-auto w-full max-w-4xl select-none ${className}`}>
      <span className="sr-only">{text}</span>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${vbWidth} ${vbHeight}`}
        aria-hidden="true"
        onMouseEnter={handleMouseMove}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="mx-auto block h-auto w-full max-h-24 cursor-crosshair overflow-visible sm:max-h-28"
      >
        <defs>
          {/* Mask that keeps solid fill everywhere EXCEPT inside the cursor circle */}
          <mask id={maskCutId}>
            <rect x="0" y="0" width={vbWidth} height={vbHeight} fill="white" />
            {cursor.active && (
              <circle
                cx={cursor.x}
                cy={cursor.y}
                r={revealRadius}
                fill="black"
              />
            )}
          </mask>

          {/* Mask that shows dashed vector outline ONLY inside the cursor circle */}
          <mask id={maskRevealId}>
            <rect x="0" y="0" width={vbWidth} height={vbHeight} fill="black" />
            {cursor.active && (
              <circle
                cx={cursor.x}
                cy={cursor.y}
                r={revealRadius}
                fill="white"
              />
            )}
          </mask>
        </defs>

        {/* Subtle baseline wireframe guide always visible at very low opacity */}
        <text
          x="50%"
          y="56%"
          textAnchor="middle"
          dominantBaseline="middle"
          fontFamily="var(--font-display)"
          fontSize={fontSize}
          fontWeight={fontWeight}
          letterSpacing={letterSpacing}
          fill="none"
          strokeDasharray="4 4"
          strokeWidth="1"
          className="stroke-red-500/25 dark:stroke-red-400/25"
        >
          {text}
        </text>

        {/* Solid primary text (punched out cleanly inside cursor reveal) */}
        <text
          x="50%"
          y="56%"
          textAnchor="middle"
          dominantBaseline="middle"
          fontFamily="var(--font-display)"
          fontSize={fontSize}
          fontWeight={fontWeight}
          letterSpacing={letterSpacing}
          mask={`url(#${maskCutId})`}
          className="fill-zinc-950 transition-colors duration-200 dark:fill-white"
        >
          {text}
        </text>

        {/* Animated dashed vector path outline revealed under the cursor */}
        <text
          x="50%"
          y="56%"
          textAnchor="middle"
          dominantBaseline="middle"
          fontFamily="var(--font-display)"
          fontSize={fontSize}
          fontWeight={fontWeight}
          letterSpacing={letterSpacing}
          fill="none"
          strokeWidth="1.75"
          strokeDasharray="6 4"
          mask={`url(#${maskRevealId})`}
          className="tech-text-dash stroke-red-600 dark:stroke-red-400"
        >
          {text}
        </text>

        {/* Delicate technical reticle ring around the reveal circle */}
        {cursor.active && (
          <g className="pointer-events-none">
            <circle
              cx={cursor.x}
              cy={cursor.y}
              r={revealRadius}
              fill="none"
              strokeWidth="1"
              strokeDasharray="3 5"
              className="stroke-red-500/45 dark:stroke-red-400/50"
            />
          </g>
        )}
      </svg>
    </h1>
  );
}

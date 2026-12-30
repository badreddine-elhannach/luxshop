import { useCallback, useRef, useState, type MouseEvent } from 'react';

interface FocusLensProps {
  src: string;
  alt: string;
  /** Diameter of the circular magnifying lens in pixels */
  lensSize?: number;
  /** Zoom magnification multiplier */
  zoom?: number;
  /** Padding class matching the image stage (e.g. "p-6") */
  paddingClassName?: string;
  /** Image classes including blend mode / rounding */
  imgClassName?: string;
  /** Loading strategy */
  loading?: 'lazy' | 'eager';
  /** Callback when image fails to load */
  onError?: () => void;
}

interface LensState {
  active: boolean;
  x: number;
  y: number;
  width: number;
  height: number;
}

export function FocusLens({
  src,
  alt,
  lensSize = 128,
  zoom = 2,
  paddingClassName = 'p-6',
  imgClassName = 'h-full w-full rounded-lg object-contain mix-blend-multiply dark:mix-blend-normal',
  loading = 'lazy',
  onError,
}: FocusLensProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [lens, setLens] = useState<LensState>({
    active: false,
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  });

  const handleMouseMove = useCallback((event: MouseEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) {
      return;
    }
    const rect = el.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, event.clientX - rect.left));
    const y = Math.max(0, Math.min(rect.height, event.clientY - rect.top));
    setLens({
      active: true,
      x,
      y,
      width: rect.width,
      height: rect.height,
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setLens((prev) => (prev.active ? { ...prev, active: false } : prev));
  }, []);

  const radius = lensSize / 2;

  return (
    <div
      ref={containerRef}
      onMouseEnter={handleMouseMove}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative flex h-full w-full items-center justify-center overflow-hidden ${paddingClassName} cursor-crosshair`}
    >
      {/* Base product image — subtly softens/dims when focus lens is active */}
      <img
        src={src}
        alt={alt}
        loading={loading}
        referrerPolicy="no-referrer"
        onError={onError}
        className={`${imgClassName} transition-opacity duration-200 ${
          lens.active ? 'opacity-55' : 'opacity-100'
        }`}
      />

      {/* Interactive Optical Focus Lens */}
      {lens.active && lens.width > 0 && lens.height > 0 && (
        <div
          aria-hidden="true"
          style={{
            width: `${lensSize}px`,
            height: `${lensSize}px`,
            left: `${lens.x - radius}px`,
            top: `${lens.y - radius}px`,
          }}
          className="pointer-events-none absolute z-10 hidden overflow-hidden rounded-full border border-white/90 shadow-[0_10px_28px_rgba(0,0,0,0.22),inset_0_0_0_1px_rgba(255,255,255,0.35)] backdrop-blur-[1px] sm:block dark:border-white/50 dark:bg-zinc-950/60 dark:shadow-[0_12px_32px_rgba(0,0,0,0.6),0_0_0_1px_rgba(255,90,71,0.35)]"
        >
          {/* Slight tinted glass surface in light mode for crisp optical separation */}
          <div className="h-full w-full bg-white/80 dark:bg-transparent">
            <div
              style={{
                width: `${lens.width}px`,
                height: `${lens.height}px`,
                transform: `translate(${radius - lens.x * zoom}px, ${radius - lens.y * zoom}px) scale(${zoom})`,
                transformOrigin: '0 0',
              }}
              className={`flex items-center justify-center ${paddingClassName}`}
            >
              <img
                src={src}
                alt=""
                referrerPolicy="no-referrer"
                className={imgClassName}
              />
            </div>
          </div>

          {/* Subtle glass glint highlight */}
          <div
            className="pointer-events-none absolute inset-0 rounded-full"
            style={{
              background:
                'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.38) 0%, rgba(255,255,255,0) 52%)',
            }}
          />
        </div>
      )}
    </div>
  );
}

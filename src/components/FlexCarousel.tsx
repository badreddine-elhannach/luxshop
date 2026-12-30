import { ChevronLeft, ChevronRight, Package, Plus } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
} from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatCategoryLabel, formatPrice } from '../services/productService';
import type { Product } from '../types/product';
import { HoloMosaic } from './HoloMosaic';

interface FlexCarouselProps {
  products: Product[];
  /** Auto-scroll speed in pixels per second */
  speed?: number;
}

const CARD_GAP = 20;

export function FlexCarousel({ products, speed = 38 }: FlexCarouselProps) {
  const { addToCart } = useCart();
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  const offsetRef = useRef<number>(0);
  const velocityRef = useRef<number>(0);
  const isHoveredRef = useRef<boolean>(false);
  const isDraggingRef = useRef<boolean>(false);
  const dragStartXRef = useRef<number>(0);
  const dragStartOffsetRef = useRef<number>(0);
  const lastPointerXRef = useRef<number>(0);
  const lastPointerTimeRef = useRef<number>(0);
  const hasDraggedDistanceRef = useRef<number>(0);

  const [isDragging, setIsDragging] = useState(false);
  const [brokenImages, setBrokenImages] = useState<Record<number, boolean>>({});

  // Take up to 8 highest-rated products for the featured showcase
  const showcase = useMemo(() => {
    return [...products]
      .sort((a, b) => b.rating.rate - a.rating.rate)
      .slice(0, 8);
  }, [products]);

  // Duplicate list twice for seamless infinite wrap
  const loopedItems = useMemo(() => {
    if (showcase.length === 0) {
      return [];
    }
    return [...showcase, ...showcase, ...showcase];
  }, [showcase]);

  const cardWidth = 264;
  const setWidth = showcase.length * (cardWidth + CARD_GAP);

  // Nudge helper for arrow controls
  const nudge = useCallback(
    (direction: -1 | 1) => {
      velocityRef.current += direction * 680;
    },
    [],
  );

  useEffect(() => {
    if (showcase.length < 3 || setWidth <= 0) {
      return;
    }

    const prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Start in the middle copy so both left and right are populated
    offsetRef.current = setWidth;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) * 0.001);
      lastTime = now;

      const viewport = viewportRef.current;
      const track = trackRef.current;

      if (!isDraggingRef.current) {
        // Auto-glide smoothly when not hovered and reduced motion is off
        const autoSpeed = prefersReducedMotion || isHoveredRef.current ? 0 : speed;
        offsetRef.current += (autoSpeed + velocityRef.current) * dt;
        // Exponential momentum decay
        velocityRef.current *= Math.pow(0.04, dt);
        if (Math.abs(velocityRef.current) < 1) {
          velocityRef.current = 0;
        }
      }

      // Seamless infinite wrap within middle copy [setWidth, setWidth * 2)
      while (offsetRef.current >= setWidth * 2) {
        offsetRef.current -= setWidth;
      }
      while (offsetRef.current < setWidth) {
        offsetRef.current += setWidth;
      }

      if (track) {
        track.style.transform = `translate3d(${-offsetRef.current}px, 0, 0)`;
      }

      // Flex lens curve transform based on each card's distance from center
      if (viewport) {
        const vpWidth = viewport.clientWidth;
        const centerX = vpWidth * 0.5;

        for (let i = 0; i < loopedItems.length; i += 1) {
          const el = itemRefs.current[i];
          if (!el) {
            continue;
          }
          const itemCenterX = i * (cardWidth + CARD_GAP) + cardWidth * 0.5 - offsetRef.current;
          const normDist = (itemCenterX - centerX) / Math.max(1, vpWidth * 0.52);
          const absDist = Math.abs(normDist);
          const clamped = Math.min(1.5, absDist);

          // Gentle liquid-lens flex curve
          const scale = 1.03 - Math.min(0.16, clamped * 0.11);
          const rotateY = Math.max(-18, Math.min(18, -normDist * 13));
          const translateY = Math.min(18, clamped * clamped * 10);
          const opacity = Math.max(0.28, 1 - Math.max(0, clamped - 0.55) * 0.85);

          el.style.transform = `perspective(950px) translate3d(0, ${translateY.toFixed(1)}px, 0) rotateY(${rotateY.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
          el.style.opacity = opacity.toFixed(3);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [loopedItems.length, setWidth, showcase.length, speed]);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    // Allow direct button/link clicks without hijacking drag
    const target = event.target as HTMLElement;
    if (target.closest('button, a')) {
      return;
    }

    isDraggingRef.current = true;
    setIsDragging(true);
    dragStartXRef.current = event.clientX;
    dragStartOffsetRef.current = offsetRef.current;
    lastPointerXRef.current = event.clientX;
    lastPointerTimeRef.current = performance.now();
    hasDraggedDistanceRef.current = 0;
    velocityRef.current = 0;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) {
      return;
    }
    const dx = event.clientX - dragStartXRef.current;
    hasDraggedDistanceRef.current = Math.max(
      hasDraggedDistanceRef.current,
      Math.abs(dx),
    );
    offsetRef.current = dragStartOffsetRef.current - dx;

    const now = performance.now();
    const dt = Math.max(0.008, (now - lastPointerTimeRef.current) * 0.001);
    const instVelocity = -(event.clientX - lastPointerXRef.current) / dt;
    velocityRef.current = velocityRef.current * 0.55 + instVelocity * 0.45;
    lastPointerXRef.current = event.clientX;
    lastPointerTimeRef.current = now;
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) {
      return;
    }
    isDraggingRef.current = false;
    setIsDragging(false);
    // Clamp throw velocity so it feels controlled and luxurious
    velocityRef.current = Math.max(-1400, Math.min(1400, velocityRef.current));
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // Ignore if pointer capture was already released.
    }
  };

  if (showcase.length < 3) {
    return null;
  }

  return (
    <section
      aria-label="Featured products flex carousel"
      className="relative mb-10"
      onMouseEnter={() => {
        isHoveredRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveredRef.current = false;
      }}
    >
      <div className="mb-4 flex items-center justify-between gap-4">
        <div className="flex items-baseline gap-2.5">
          <h2 className="font-display text-lg font-semibold tracking-tight text-zinc-950 dark:text-white">
            Featured Highlights
          </h2>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">
            Drag to explore
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => nudge(-1)}
            aria-label="Scroll carousel left"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200/80 bg-white/75 text-zinc-700 backdrop-blur-sm transition-colors hover:border-red-400/60 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-red-500 dark:border-white/15 dark:bg-zinc-950/60 dark:text-zinc-200 dark:hover:border-red-400/60 dark:hover:text-red-300"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => nudge(1)}
            aria-label="Scroll carousel right"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200/80 bg-white/75 text-zinc-700 backdrop-blur-sm transition-colors hover:border-red-400/60 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-red-500 dark:border-white/15 dark:bg-zinc-950/60 dark:text-zinc-200 dark:hover:border-red-400/60 dark:hover:text-red-300"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Carousel Viewport with glass-fade edge masks */}
      <div
        ref={viewportRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className={`relative overflow-hidden py-6 select-none ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        style={{
          WebkitMaskImage:
            'linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)',
          maskImage:
            'linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)',
        }}
      >
        <div
          ref={trackRef}
          className="flex items-stretch will-change-transform"
          style={{ gap: `${CARD_GAP}px` }}
        >
          {loopedItems.map((product, idx) => (
            <div
              key={`${product.id}-${idx}`}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              style={{ width: `${cardWidth}px` }}
              className="shrink-0 will-change-transform"
            >
              <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-red-500/25 bg-transparent backdrop-blur-[2px] transition-colors duration-200 hover:border-red-400/60">
                <HoloMosaic seed={product.id + idx} isHovered={false} />

                <Link
                  to={`/product/${product.id}`}
                  draggable={false}
                  className="relative z-10 flex h-44 w-full items-center justify-center p-5 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-red-500"
                  aria-label={`View ${product.title}`}
                >
                  {brokenImages[product.id] ? (
                    <Package
                      className="h-9 w-9 text-zinc-400"
                      aria-hidden="true"
                    />
                  ) : (
                    <img
                      src={product.image}
                      alt={product.title}
                      draggable={false}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenImages((prev) => ({
                          ...prev,
                          [product.id]: true,
                        }))
                      }
                      className="h-full w-full rounded-lg object-contain mix-blend-multiply transition-transform duration-200 group-hover:scale-105 dark:mix-blend-normal"
                    />
                  )}
                </Link>

                <div className="relative z-10 flex flex-1 flex-col border-t border-red-500/20 p-3.5 dark:border-red-400/15">
                  <p className="mb-1 text-[11px] font-medium text-zinc-600 dark:text-zinc-300">
                    {formatCategoryLabel(product.category)} · ★{' '}
                    <span className="tabular-nums">
                      {product.rating.rate.toFixed(1)}
                    </span>
                  </p>
                  <h3 className="mb-3 line-clamp-1 text-sm font-semibold text-zinc-900 dark:text-white">
                    <Link
                      to={`/product/${product.id}`}
                      draggable={false}
                      className="hover:text-red-600 dark:hover:text-red-300"
                    >
                      {product.title}
                    </Link>
                  </h3>

                  <div className="mt-auto flex items-center justify-between gap-2">
                    <span className="text-base font-semibold tabular-nums text-zinc-950 dark:text-white">
                      {formatPrice(product.price)}
                    </span>
                    <button
                      type="button"
                      onClick={() => addToCart(product, 1)}
                      aria-label={`Add ${product.title} to bag`}
                      className="inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-md bg-zinc-900 px-2.5 text-xs font-medium text-white transition-colors hover:bg-red-600 dark:bg-white dark:text-zinc-950 dark:hover:bg-red-500 dark:hover:text-white"
                    >
                      <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

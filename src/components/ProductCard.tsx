import { Check, Package, Plus } from 'lucide-react';
import { useCallback, useEffect, useState, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatCategoryLabel, formatPrice } from '../services/productService';
import type { Product } from '../types/product';
import { FocusLens } from './FocusLens';
import { HoloMosaic } from './HoloMosaic';
import { RatingStars } from './RatingStars';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const [imageError, setImageError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const [pointer, setPointer] = useState({ x: 50, y: 35, hovered: false });
  const [wave, setWave] = useState({ key: 0, x: 50, y: 50 });

  useEffect(() => {
    setImageError(false);
  }, [product.image]);

  useEffect(() => {
    if (!justAdded) {
      return;
    }
    const timer = window.setTimeout(() => setJustAdded(false), 1200);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  const handleCardMouseMove = useCallback((event: MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    setPointer({ x, y, hovered: true });
  }, []);

  const handleCardMouseLeave = useCallback(() => {
    setPointer((prev) => ({ ...prev, hovered: false }));
  }, []);

  const handleCardPointerDown = useCallback((event: MouseEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    setWave((prev) => ({ key: prev.key + 1, x, y }));
  }, []);

  const handleAdd = () => {
    addToCart(product, 1);
    setJustAdded(true);
  };

  return (
    <article
      onMouseMove={handleCardMouseMove}
      onMouseEnter={handleCardMouseMove}
      onMouseLeave={handleCardMouseLeave}
      onMouseDown={handleCardPointerDown}
      className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-red-500/25 bg-transparent backdrop-blur-[2px] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-red-500/55 hover:shadow-[0_10px_30px_rgba(220,38,38,0.16)] dark:border-red-500/25 dark:bg-transparent dark:hover:border-red-400/60 dark:hover:shadow-[0_12px_32px_rgba(239,68,68,0.22)]"
    >
      {/* Red Holo Mosaic Background */}
      <HoloMosaic
        seed={product.id}
        pointerX={pointer.x}
        pointerY={pointer.y}
        isHovered={pointer.hovered}
        waveKey={wave.key}
        waveX={wave.x}
        waveY={wave.y}
      />

      {/* Foreground Card Content */}
      <Link
        to={`/product/${product.id}`}
        className="relative z-10 flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-transparent focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-red-500"
        aria-label={`View details for ${product.title}`}
      >
        {imageError ? (
          <div className="m-6 flex h-[calc(100%-3rem)] w-[calc(100%-3rem)] flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-red-400/40 bg-transparent px-4 text-center text-zinc-400">
            <Package className="h-8 w-8" aria-hidden="true" />
            <span className="line-clamp-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {product.title}
            </span>
          </div>
        ) : (
          <FocusLens
            src={product.image}
            alt={product.title}
            lensSize={118}
            zoom={2}
            paddingClassName="p-6"
            loading="lazy"
            onError={() => setImageError(true)}
            imgClassName="h-full w-full rounded-lg object-contain mix-blend-multiply dark:mix-blend-normal"
          />
        )}
      </Link>

      <div className="relative z-10 flex flex-1 flex-col border-t border-red-500/20 p-4 dark:border-red-400/15">
        {/* Clean unboxed metadata row */}
        <div className="mb-2 flex items-center justify-between gap-2 text-xs text-zinc-600 dark:text-zinc-300">
          <span className="truncate font-medium">
            {formatCategoryLabel(product.category)}
          </span>
          <span aria-hidden="true" className="text-red-400/60">
            ·
          </span>
          <RatingStars rate={product.rating.rate} count={product.rating.count} />
        </div>

        <h2 className="mb-4 min-h-[2.75rem] text-[15px] font-semibold leading-snug text-zinc-900 dark:text-zinc-50">
          <Link
            to={`/product/${product.id}`}
            className="line-clamp-2 transition-colors hover:text-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 dark:hover:text-red-300"
          >
            {product.title}
          </Link>
        </h2>

        <div className="mt-auto space-y-3 border-t border-red-500/20 pt-3 dark:border-red-400/15">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-lg font-semibold tabular-nums text-zinc-950 dark:text-white">
              {formatPrice(product.price)}
            </span>
            <Link
              to={`/product/${product.id}`}
              className="shrink-0 whitespace-nowrap text-xs font-medium text-zinc-700 underline-offset-4 transition-colors hover:text-red-600 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 dark:text-zinc-300 dark:hover:text-red-300"
            >
              View details
            </Link>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className={`inline-flex h-10 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-4 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 ${
              justAdded
                ? 'bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500'
                : 'bg-zinc-900 text-white hover:bg-red-600 dark:bg-white dark:text-zinc-950 dark:hover:bg-red-500 dark:hover:text-white'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Added to bag</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Add to bag</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

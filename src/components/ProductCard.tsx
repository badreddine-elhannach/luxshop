import { Check, Package, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatCategoryLabel, formatPrice } from '../services/productService';
import type { Product } from '../types/product';
import { RatingStars } from './RatingStars';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const [imageError, setImageError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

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

  const handleAdd = () => {
    addToCart(product, 1);
    setJustAdded(true);
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-zinc-200/70 bg-transparent backdrop-blur-[2px] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-zinc-300 hover:bg-white/30 hover:shadow-md dark:border-white/10 dark:bg-transparent dark:hover:border-white/25 dark:hover:bg-white/[0.04] dark:hover:shadow-black/30">
      <Link
        to={`/product/${product.id}`}
        className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-transparent p-6 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-zinc-900 dark:focus-visible:outline-white"
        aria-label={`View details for ${product.title}`}
      >
        {imageError ? (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-zinc-300/70 bg-transparent px-4 text-center text-zinc-400 dark:border-white/15">
            <Package className="h-8 w-8" aria-hidden="true" />
            <span className="line-clamp-2 text-xs font-medium text-zinc-500 dark:text-zinc-400">
              {product.title}
            </span>
          </div>
        ) : (
          <img
            src={product.image}
            alt={product.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className="h-full w-full rounded-lg object-contain mix-blend-multiply transition-transform duration-200 ease-out group-hover:scale-[1.04] dark:mix-blend-normal"
          />
        )}
      </Link>

      <div className="flex flex-1 flex-col border-t border-zinc-200/60 p-4 dark:border-white/10">
        {/* Clean unboxed metadata row */}
        <div className="mb-2 flex items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <span className="truncate font-medium">
            {formatCategoryLabel(product.category)}
          </span>
          <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">
            ·
          </span>
          <RatingStars rate={product.rating.rate} count={product.rating.count} />
        </div>

        <h2 className="mb-4 min-h-[2.75rem] text-[15px] font-semibold leading-snug text-zinc-900 dark:text-zinc-100">
          <Link
            to={`/product/${product.id}`}
            className="line-clamp-2 transition-colors hover:text-zinc-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:hover:text-zinc-300 dark:focus-visible:outline-zinc-100"
          >
            {product.title}
          </Link>
        </h2>

        <div className="mt-auto space-y-3 border-t border-zinc-200/60 pt-3 dark:border-white/10">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-lg font-semibold tabular-nums text-zinc-950 dark:text-white">
              {formatPrice(product.price)}
            </span>
            <Link
              to={`/product/${product.id}`}
              className="shrink-0 whitespace-nowrap text-xs font-medium text-zinc-600 underline-offset-4 transition-colors hover:text-zinc-950 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:text-zinc-400 dark:hover:text-white dark:focus-visible:outline-zinc-100"
            >
              View details
            </Link>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className={`inline-flex h-10 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-4 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 ${
              justAdded
                ? 'bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500'
                : 'bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200'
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

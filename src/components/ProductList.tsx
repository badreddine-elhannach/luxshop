import { AlertCircle, RefreshCw, SearchX } from 'lucide-react';
import type { Product } from '../types/product';
import { Loader } from './Loader';
import { ProductCard } from './ProductCard';

interface ProductListProps {
  products: Product[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onClearFilters?: () => void;
  hasActiveFilters?: boolean;
}

export function ProductList({
  products,
  loading,
  error,
  onRetry,
  onClearFilters,
  hasActiveFilters = false,
}: ProductListProps) {
  if (loading) {
    return <Loader count={8} label="Loading products from catalog..." />;
  }

  if (error) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center justify-center rounded-xl border border-zinc-200 bg-white/95 px-6 py-16 text-center backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900/90"
      >
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400">
          <AlertCircle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
          Could not load products
        </h2>
        <p className="mt-2 max-w-md text-sm text-zinc-600 dark:text-zinc-400">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-lg bg-zinc-900 px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 dark:focus-visible:outline-white"
        >
          <RefreshCw className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Try again</span>
        </button>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-zinc-200 bg-white/95 px-6 py-16 text-center backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900/90">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
          <SearchX className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
          No matching products found
        </h2>
        <p className="mt-2 max-w-md text-sm text-zinc-600 dark:text-zinc-400">
          Try adjusting your search term, category selection, or minimum rating filter.
        </p>
        {hasActiveFilters && onClearFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="mt-6 inline-flex h-10 items-center whitespace-nowrap rounded-lg border border-zinc-300 bg-white px-5 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700 dark:focus-visible:outline-white"
          >
            Clear all filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

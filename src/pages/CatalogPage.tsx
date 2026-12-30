import { ChevronDown, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CategoryFilter } from '../components/CategoryFilter';
import { FlexCarousel } from '../components/FlexCarousel';
import { ProductList } from '../components/ProductList';
import { SearchBar } from '../components/SearchBar';
import { TechText } from '../components/TechText';
import { useFetch } from '../hooks/useFetch';
import {
  formatCategoryLabel,
  getAllProducts,
  getProductsByCategory,
} from '../services/productService';
import type { SortOption } from '../types/product';

interface CatalogPageProps {
  categories: string[];
  categoriesLoading: boolean;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
}

export function CatalogPage({
  categories,
  categoriesLoading,
  selectedCategory,
  onCategoryChange,
}: CatalogPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [minRating, setMinRating] = useState<number>(0);

  const {
    data: fetchedProducts,
    loading,
    error,
    refetch,
  } = useFetch(
    (signal) =>
      selectedCategory === 'all'
        ? getAllProducts(signal)
        : getProductsByCategory(selectedCategory, signal),
    [selectedCategory],
  );

  const products = fetchedProducts ?? [];

  const filteredProducts = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const matches = products.filter((product) => {
      const matchesTitle =
        !normalizedQuery ||
        product.title.toLowerCase().includes(normalizedQuery);
      const matchesRating = product.rating.rate >= minRating;
      return matchesTitle && matchesRating;
    });

    switch (sortBy) {
      case 'price-asc':
        return [...matches].sort((a, b) => a.price - b.price);
      case 'price-desc':
        return [...matches].sort((a, b) => b.price - a.price);
      case 'rating-desc':
        return [...matches].sort((a, b) => b.rating.rate - a.rating.rate);
      case 'featured':
      default:
        return matches;
    }
  }, [products, searchQuery, minRating, sortBy]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    selectedCategory !== 'all' ||
    minRating > 0 ||
    sortBy !== 'featured';

  const handleClearFilters = () => {
    setSearchQuery('');
    onCategoryChange('all');
    setMinRating(0);
    setSortBy('featured');
  };

  return (
    <main className="mx-auto max-w-7xl px-4 pt-10 pb-12 sm:px-6 lg:px-8">
      {/* Centered Editorial Tech Header */}
      <section className="mb-10 flex flex-col items-center justify-center gap-3 border-b border-zinc-200/80 pb-8 text-center dark:border-zinc-800/80">
        <TechText
          text={
            selectedCategory === 'all'
              ? 'LuxShop Collection'
              : formatCategoryLabel(selectedCategory)
          }
          fontSize={72}
          fontWeight={700}
          letterSpacing={-1.5}
          revealRadius={112}
        />

        <p className="max-w-xl text-sm text-zinc-600 sm:text-[15px] dark:text-zinc-400">
          Browse curated apparel, jewelry, and electronics updated live in our storefront catalog.
        </p>

        {!loading && !error && (
          <p
            aria-live="polite"
            className="text-sm tabular-nums text-zinc-500 dark:text-zinc-400"
          >
            Showing{' '}
            <span className="font-semibold text-zinc-900 dark:text-white">
              {filteredProducts.length}
            </span>{' '}
            of{' '}
            <span className="font-semibold text-zinc-900 dark:text-white">
              {products.length}
            </span>{' '}
            {products.length === 1 ? 'product' : 'products'}
          </p>
        )}
      </section>

      {/* Featured Flex Carousel */}
      {!loading && !error && products.length >= 3 && (
        <FlexCarousel products={products} />
      )}

      {/* Filter & Sort Toolbar */}
      <section
        aria-label="Search, filter, and sort products"
        className="mb-8 flex flex-col gap-3 lg:flex-row lg:items-center"
      >
        <div className="w-full lg:flex-1">
          <SearchBar value={searchQuery} onChange={setSearchQuery} />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:flex lg:items-center">
          <div className="lg:w-48">
            <CategoryFilter
              categories={categories}
              selectedCategory={selectedCategory}
              onChange={onCategoryChange}
              disabled={categoriesLoading}
            />
          </div>

          <div className="relative lg:w-40">
            <label htmlFor="rating-filter" className="sr-only">
              Minimum rating
            </label>
            <select
              id="rating-filter"
              value={minRating}
              onChange={(event) => setMinRating(Number(event.target.value))}
              className="h-11 w-full cursor-pointer appearance-none rounded-lg border border-zinc-200 bg-white/95 pr-9 pl-3.5 text-sm font-medium text-zinc-800 transition-colors duration-150 hover:border-zinc-300 focus:border-zinc-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/10 dark:border-zinc-800 dark:bg-zinc-900/85 dark:text-zinc-100 dark:hover:border-zinc-700 dark:focus:border-zinc-400 dark:focus-visible:ring-white/10"
            >
              <option value={0}>Any Rating</option>
              <option value={3}>3.0+ Stars</option>
              <option value={4}>4.0+ Stars</option>
              <option value={4.5}>4.5+ Stars</option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-zinc-500 dark:text-zinc-400"
              aria-hidden="true"
            />
          </div>

          <div className="relative lg:w-48">
            <label htmlFor="sort-order" className="sr-only">
              Sort products
            </label>
            <select
              id="sort-order"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as SortOption)}
              className="h-11 w-full cursor-pointer appearance-none rounded-lg border border-zinc-200 bg-white/95 pr-9 pl-3.5 text-sm font-medium text-zinc-800 transition-colors duration-150 hover:border-zinc-300 focus:border-zinc-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/10 dark:border-zinc-800 dark:bg-zinc-900/85 dark:text-zinc-100 dark:hover:border-zinc-700 dark:focus:border-zinc-400 dark:focus-visible:ring-white/10"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating-desc">Rating: Highest First</option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-zinc-500 dark:text-zinc-400"
              aria-hidden="true"
            />
          </div>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={handleClearFilters}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-zinc-200 bg-white/95 px-3.5 text-sm font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-zinc-900 dark:border-zinc-800 dark:bg-zinc-900/85 dark:text-zinc-200 dark:hover:border-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-white dark:focus-visible:outline-white"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Reset</span>
          </button>
        )}
      </section>

      {/* Product Grid */}
      <ProductList
        products={filteredProducts}
        loading={loading}
        error={error}
        onRetry={refetch}
        onClearFilters={handleClearFilters}
        hasActiveFilters={hasActiveFilters}
      />
    </main>
  );
}

import {
  AlertCircle,
  ArrowLeft,
  Check,
  Minus,
  Package,
  Plus,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FocusLens } from '../components/FocusLens';
import { HoloMosaic } from '../components/HoloMosaic';
import { ProductCard } from '../components/ProductCard';
import { RatingStars } from '../components/RatingStars';
import { useCart } from '../context/CartContext';
import { useFetch } from '../hooks/useFetch';
import {
  formatCategoryLabel,
  formatPrice,
  getProductById,
  getProductsByCategory,
} from '../services/productService';

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { addToCart, openCart } = useCart();

  const [quantity, setQuantity] = useState(1);
  const [imageError, setImageError] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const {
    data: product,
    loading,
    error,
    refetch,
  } = useFetch((signal) => {
    if (!id) {
      throw new Error('Missing product ID.');
    }
    return getProductById(id, signal);
  }, [id]);

  const { data: categoryProducts } = useFetch(
    (signal) =>
      product?.category
        ? getProductsByCategory(product.category, signal)
        : Promise.resolve([]),
    [product?.category],
  );

  useEffect(() => {
    setQuantity(1);
    setImageError(false);
    setJustAdded(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [id]);

  useEffect(() => {
    if (!justAdded) {
      return;
    }
    const timer = window.setTimeout(() => setJustAdded(false), 1800);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  const relatedProducts = (categoryProducts ?? [])
    .filter((item) => item.id !== product?.id)
    .slice(0, 4);

  const handleAddToBag = () => {
    if (!product) {
      return;
    }
    addToCart(product, quantity);
    setJustAdded(true);
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 h-4 w-36 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="aspect-square animate-pulse rounded-2xl border border-zinc-200/70 bg-transparent dark:border-white/10 lg:col-span-6" />
          <div className="space-y-4 lg:col-span-6">
            <div className="h-4 w-28 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-9 w-3/4 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-5 w-40 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-8 w-24 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="space-y-2 pt-4">
              <div className="h-4 w-full animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-4 w-full animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
              <div className="h-4 w-2/3 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
            </div>
            <div className="h-12 w-full animate-pulse rounded-lg bg-zinc-200 pt-6 dark:bg-zinc-800" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div
          role="alert"
          className="mx-auto flex max-w-lg flex-col items-center rounded-xl border border-zinc-200 bg-white/95 px-6 py-14 text-center backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900/90"
        >
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="font-display text-xl font-semibold text-zinc-950 dark:text-white">
            Product unavailable
          </h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            {error ?? 'We could not find the requested product in the catalog.'}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={refetch}
              className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-lg bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Retry</span>
            </button>
            <Link
              to="/"
              className="inline-flex h-10 items-center whitespace-nowrap rounded-lg border border-zinc-300 bg-white px-4 text-sm font-medium text-zinc-900 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
            >
              Back to catalog
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 pt-8 pb-16 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-8 flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400"
      >
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 font-medium text-zinc-700 transition-colors hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:text-zinc-300 dark:hover:text-white dark:focus-visible:outline-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Catalog</span>
        </Link>
        <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">
          /
        </span>
        <span className="truncate">{formatCategoryLabel(product.category)}</span>
      </nav>

      {/* Two-Column Product Showcase */}
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Image Frame with Focus Lens & Red Holo Mosaic */}
        <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl border border-red-500/25 bg-transparent lg:sticky lg:top-24 lg:col-span-6 dark:border-red-400/25">
          <HoloMosaic seed={product.id} isHovered={false} />
          <div className="relative z-10 flex h-full w-full items-center justify-center">
            {imageError ? (
              <div className="flex flex-col items-center gap-3 p-10 text-center text-zinc-400">
                <Package className="h-14 w-14" aria-hidden="true" />
                <span className="text-sm font-medium text-zinc-500">
                  Image unavailable
                </span>
              </div>
            ) : (
              <FocusLens
                src={product.image}
                alt={product.title}
                lensSize={180}
                zoom={2.4}
                paddingClassName="p-10 sm:p-14"
                loading="eager"
                onError={() => setImageError(true)}
                imgClassName="h-full w-full rounded-xl object-contain mix-blend-multiply dark:mix-blend-normal"
              />
            )}
          </div>
        </div>

        {/* Contiguous Purchase Module */}
        <section className="rounded-2xl border border-transparent lg:sticky lg:top-24 lg:col-span-6 dark:border-zinc-800/80 dark:bg-zinc-950/65 dark:p-6 dark:backdrop-blur-md">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
            <span className="font-medium text-zinc-700 dark:text-zinc-200">
              {formatCategoryLabel(product.category)}
            </span>
            <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">
              ·
            </span>
            <RatingStars
              rate={product.rating.rate}
              count={product.rating.count}
              size="md"
            />
          </div>

          <h1 className="font-display text-2xl font-bold leading-tight tracking-tight text-balance text-zinc-950 sm:text-3xl dark:text-white">
            {product.title}
          </h1>

          <p className="mt-4 text-3xl font-semibold tabular-nums text-zinc-950 dark:text-white">
            {formatPrice(product.price)}
          </p>

          <p className="mt-6 max-w-prose text-[15px] leading-relaxed text-zinc-600 dark:text-zinc-300">
            {product.description}
          </p>

          {/* Quantity & Actions */}
          <div className="mt-8 space-y-4 border-t border-zinc-200 pt-6 dark:border-zinc-800">
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Quantity
              </span>
              <div className="inline-flex items-center rounded-lg border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900">
                <button
                  type="button"
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-10 w-10 items-center justify-center text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="w-10 text-center text-sm font-semibold tabular-nums text-zinc-950 dark:text-white">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((prev) => Math.min(20, prev + 1))}
                  aria-label="Increase quantity"
                  className="flex h-10 w-10 items-center justify-center text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <span className="text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                Subtotal: {formatPrice(product.price * quantity)}
              </span>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleAddToBag}
                className={`inline-flex h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-6 text-sm font-semibold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-white ${
                  justAdded
                    ? 'bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500'
                    : 'bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200'
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Added to bag</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Add to bag</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={openCart}
                className="inline-flex h-12 items-center justify-center whitespace-nowrap rounded-lg border border-zinc-300 bg-white px-6 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800 dark:focus-visible:outline-white"
              >
                View bag
              </button>
            </div>
          </div>

          {/* Quiet Store Details */}
          <dl className="mt-8 grid grid-cols-1 gap-4 border-t border-zinc-200 pt-6 text-sm sm:grid-cols-3 dark:border-zinc-800">
            <div className="flex items-start gap-2.5">
              <Truck
                className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500 dark:text-zinc-400"
                aria-hidden="true"
              />
              <div>
                <dt className="font-medium text-zinc-900 dark:text-white">Free delivery</dt>
                <dd className="text-xs text-zinc-500 dark:text-zinc-400">Orders over $100</dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <RotateCcw
                className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500 dark:text-zinc-400"
                aria-hidden="true"
              />
              <div>
                <dt className="font-medium text-zinc-900 dark:text-white">30-day returns</dt>
                <dd className="text-xs text-zinc-500 dark:text-zinc-400">
                  Hassle-free exchanges
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500 dark:text-zinc-400"
                aria-hidden="true"
              />
              <div>
                <dt className="font-medium text-zinc-900 dark:text-white">Verified catalog</dt>
                <dd className="text-xs text-zinc-500 dark:text-zinc-400">Live API pricing</dd>
              </div>
            </div>
          </dl>
        </section>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 border-t border-zinc-200 pt-12 dark:border-zinc-800">
          <div className="mb-6 flex items-baseline justify-between gap-4">
            <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
              More in {formatCategoryLabel(product.category)}
            </h2>
            <Link
              to="/"
              className="shrink-0 whitespace-nowrap text-sm font-medium text-zinc-600 underline-offset-4 hover:text-zinc-950 hover:underline dark:text-zinc-400 dark:hover:text-white"
            >
              View all
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

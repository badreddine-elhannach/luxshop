import { CheckCircle2, Minus, Package, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatCategoryLabel, formatPrice } from '../services/productService';

const FREE_SHIPPING_THRESHOLD = 100;

interface CompletedOrder {
  orderNumber: string;
  itemCount: number;
  total: number;
}

export function CartDrawer() {
  const {
    items,
    totalItems,
    subtotal,
    isOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const [completedOrder, setCompletedOrder] = useState<CompletedOrder | null>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeCart();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, closeCart]);

  useEffect(() => {
    if (!isOpen && completedOrder) {
      const timer = window.setTimeout(() => setCompletedOrder(null), 200);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen, completedOrder]);

  if (!isOpen) {
    return null;
  }

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressPct = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  const handleCheckout = () => {
    const orderNumber = `LX-${Math.floor(1000 + Math.random() * 9000)}`;
    setCompletedOrder({
      orderNumber,
      itemCount: totalItems,
      total: subtotal,
    });
    clearCart();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
    >
      {/* Backdrop */}
      <button
        type="button"
        onClick={closeCart}
        aria-label="Close shopping bag"
        className="fixed inset-0 bg-zinc-950/40 backdrop-blur-[2px] transition-opacity dark:bg-black/65"
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-colors dark:border-l dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
          <div className="flex items-baseline gap-2">
            <h2 className="font-display text-lg font-semibold text-zinc-950 dark:text-white">
              Shopping Bag
            </h2>
            <span className="text-sm tabular-nums text-zinc-500 dark:text-zinc-400">
              ({totalItems} {totalItems === 1 ? 'item' : 'items'})
            </span>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close shopping bag"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white dark:focus-visible:outline-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {completedOrder ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-semibold text-zinc-950 dark:text-white">
                Order Confirmed
              </h3>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                Order{' '}
                <span className="font-semibold text-zinc-900 dark:text-white">
                  {completedOrder.orderNumber}
                </span>{' '}
                has been placed successfully.
              </p>
              <div className="mt-6 w-full space-y-2 rounded-lg border border-zinc-200 bg-zinc-50 p-4 text-sm dark:border-zinc-800 dark:bg-zinc-900">
                <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                  <span>Items ordered</span>
                  <span className="tabular-nums font-medium text-zinc-900 dark:text-white">
                    {completedOrder.itemCount}
                  </span>
                </div>
                <div className="flex justify-between border-t border-zinc-200 pt-2 text-zinc-900 dark:border-zinc-800 dark:text-white">
                  <span className="font-medium">Total paid</span>
                  <span className="tabular-nums font-semibold">
                    {formatPrice(completedOrder.total)}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCompletedOrder(null);
                  closeCart();
                }}
                className="mt-6 inline-flex h-10 items-center whitespace-nowrap rounded-lg bg-zinc-900 px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                Continue shopping
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 text-zinc-400 dark:bg-zinc-900 dark:text-zinc-500">
                <ShoppingBag className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="font-display text-base font-semibold text-zinc-950 dark:text-white">
                Your bag is empty
              </h3>
              <p className="mt-1.5 max-w-xs text-sm text-zinc-500 dark:text-zinc-400">
                Browse the catalog and add products to save them here for later.
              </p>
              <button
                type="button"
                onClick={closeCart}
                className="mt-6 inline-flex h-10 items-center whitespace-nowrap rounded-lg bg-zinc-900 px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                Explore catalog
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Free shipping note */}
              <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3.5 dark:border-zinc-800 dark:bg-zinc-900">
                <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  {remainingForFreeShipping === 0
                    ? 'You unlocked complimentary shipping.'
                    : `Add ${formatPrice(remainingForFreeShipping)} more for complimentary shipping.`}
                </p>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                  <div
                    className="h-full rounded-full bg-zinc-900 transition-all duration-300 dark:bg-white"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {items.map(({ product, quantity }) => (
                  <li key={product.id} className="flex gap-4 py-4 first:pt-0">
                    <Link
                      to={`/product/${product.id}`}
                      onClick={closeCart}
                      className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg border border-zinc-200/70 bg-transparent p-2 dark:border-white/10"
                    >
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full rounded object-contain mix-blend-multiply dark:mix-blend-normal"
                        />
                      ) : (
                        <Package className="h-6 w-6 text-zinc-400" aria-hidden="true" />
                      )}
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            to={`/product/${product.id}`}
                            onClick={closeCart}
                            className="line-clamp-2 text-sm font-medium leading-snug text-zinc-900 hover:underline dark:text-zinc-100"
                          >
                            {product.title}
                          </Link>
                          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                            {formatCategoryLabel(product.category)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          aria-label={`Remove ${product.title} from bag`}
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-zinc-900 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-red-400 dark:focus-visible:outline-white"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="mt-auto flex items-center justify-between pt-3">
                        <div className="inline-flex items-center rounded-lg border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900">
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, quantity - 1)}
                            aria-label={`Decrease quantity of ${product.title}`}
                            className="flex h-8 w-8 items-center justify-center text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="w-8 text-center text-xs font-semibold tabular-nums text-zinc-900 dark:text-white">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(product.id, quantity + 1)}
                            aria-label={`Increase quantity of ${product.title}`}
                            className="flex h-8 w-8 items-center justify-center text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold tabular-nums text-zinc-950 dark:text-white">
                          {formatPrice(product.price * quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Footer */}
        {!completedOrder && items.length > 0 && (
          <div className="border-t border-zinc-200 bg-zinc-50/70 px-6 py-5 dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-baseline justify-between text-sm text-zinc-600 dark:text-zinc-400">
              <span>Shipping</span>
              <span className="font-medium text-zinc-900 dark:text-white">
                {remainingForFreeShipping === 0 ? 'Free' : 'Calculated at checkout'}
              </span>
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-base font-medium text-zinc-900 dark:text-zinc-100">
                Subtotal
              </span>
              <span className="text-xl font-semibold tabular-nums text-zinc-950 dark:text-white">
                {formatPrice(subtotal)}
              </span>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="mt-4 inline-flex h-11 w-full items-center justify-center whitespace-nowrap rounded-lg bg-zinc-900 px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 dark:focus-visible:outline-white"
            >
              Checkout
            </button>

            <button
              type="button"
              onClick={clearCart}
              className="mt-2.5 inline-flex h-9 w-full items-center justify-center whitespace-nowrap rounded-lg text-xs font-medium text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
            >
              Clear bag
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}

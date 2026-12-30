import { Check, X } from 'lucide-react';
import { useCart } from '../context/CartContext';

export function Toast() {
  const { toastMessage, openCart, dismissToast } = useCart();

  if (!toastMessage) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-4 bottom-4 z-40 flex max-w-sm items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-white shadow-lg dark:border-zinc-200 dark:bg-white dark:text-zinc-950"
    >
      <Check
        className="h-4 w-4 shrink-0 text-emerald-400 dark:text-emerald-600"
        aria-hidden="true"
      />
      <p className="min-w-0 flex-1 truncate">{toastMessage}</p>
      <button
        type="button"
        onClick={() => {
          dismissToast();
          openCart();
        }}
        className="shrink-0 whitespace-nowrap text-xs font-semibold text-zinc-200 underline underline-offset-4 hover:text-white dark:text-zinc-700 dark:hover:text-zinc-950"
      >
        View bag
      </button>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Dismiss notification"
        className="shrink-0 text-zinc-400 hover:text-white dark:text-zinc-500 dark:hover:text-zinc-950"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

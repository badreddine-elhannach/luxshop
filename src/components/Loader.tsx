interface LoaderProps {
  count?: number;
  label?: string;
}

export function Loader({ count = 8, label = 'Loading products...' }: LoaderProps) {
  return (
    <div role="status" aria-live="polite" aria-label={label}>
      <p className="mb-5 text-sm text-zinc-500 dark:text-zinc-400">{label}</p>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: count }).map((_, index) => (
          <div
            key={index}
            className="flex flex-col overflow-hidden rounded-xl border border-zinc-200/70 bg-transparent dark:border-white/10"
          >
            <div className="aspect-[4/3] w-full animate-pulse bg-zinc-200/50 dark:bg-white/5" />
            <div className="flex flex-1 flex-col gap-3 p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="h-3 w-20 animate-pulse rounded bg-zinc-200/60 dark:bg-white/10" />
                <div className="h-3 w-12 animate-pulse rounded bg-zinc-200/60 dark:bg-white/10" />
              </div>
              <div className="space-y-2">
                <div className="h-4 w-full animate-pulse rounded bg-zinc-200/60 dark:bg-white/10" />
                <div className="h-4 w-3/4 animate-pulse rounded bg-zinc-200/60 dark:bg-white/10" />
              </div>
              <div className="mt-auto flex items-center justify-between pt-3">
                <div className="h-5 w-16 animate-pulse rounded bg-zinc-200/60 dark:bg-white/10" />
                <div className="h-9 w-24 animate-pulse rounded-lg bg-zinc-200/60 dark:bg-white/10" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

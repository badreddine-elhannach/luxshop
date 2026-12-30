import { Star } from 'lucide-react';

interface RatingStarsProps {
  rate: number;
  count?: number;
  size?: 'sm' | 'md';
}

export function RatingStars({ rate, count, size = 'sm' }: RatingStarsProps) {
  const starSize = size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';
  const roundedRate = Math.round(rate * 2) / 2;

  return (
    <div
      className="inline-flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400"
      aria-label={`Rated ${rate.toFixed(1)} out of 5${typeof count === 'number' ? ` from ${count} reviews` : ''}`}
    >
      <div className="inline-flex items-center gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((index) => {
          const filled = index <= Math.round(roundedRate);
          return (
            <Star
              key={index}
              className={`${starSize} ${
                filled
                  ? 'fill-amber-500 text-amber-500'
                  : 'fill-zinc-200 text-zinc-200 dark:fill-zinc-700 dark:text-zinc-700'
              }`}
            />
          );
        })}
      </div>
      <span className="font-medium tabular-nums text-zinc-800 dark:text-zinc-200">
        {rate.toFixed(1)}
      </span>
      {typeof count === 'number' && (
        <span className="tabular-nums text-zinc-400 dark:text-zinc-500">({count})</span>
      )}
    </div>
  );
}

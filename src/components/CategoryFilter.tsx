import { ChevronDown } from 'lucide-react';
import { formatCategoryLabel } from '../services/productService';

interface CategoryFilterProps {
  categories: string[];
  selectedCategory: string;
  onChange: (category: string) => void;
  disabled?: boolean;
}

export function CategoryFilter({
  categories,
  selectedCategory,
  onChange,
  disabled = false,
}: CategoryFilterProps) {
  return (
    <div className="relative">
      <label htmlFor="category-filter" className="sr-only">
        Filter by category
      </label>
      <select
        id="category-filter"
        value={selectedCategory}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full cursor-pointer appearance-none rounded-lg border border-zinc-200 bg-white/95 pr-9 pl-3.5 text-sm font-medium text-zinc-800 transition-colors duration-150 hover:border-zinc-300 focus:border-zinc-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-900/85 dark:text-zinc-100 dark:hover:border-zinc-700 dark:focus:border-zinc-400 dark:focus-visible:ring-white/10"
      >
        <option value="all">All Categories</option>
        {categories.map((category) => (
          <option key={category} value={category}>
            {formatCategoryLabel(category)}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-zinc-500 dark:text-zinc-400"
        aria-hidden="true"
      />
    </div>
  );
}

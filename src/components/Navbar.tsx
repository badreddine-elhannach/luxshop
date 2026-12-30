import { Moon, ShoppingBag, Sun } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import { formatCategoryLabel } from '../services/productService';
import { ElectricLogo } from './ElectricLogo';

interface NavbarProps {
  categories: string[];
  activeCategory: string;
  onSelectCategory: (category: string) => void;
}

export function Navbar({ categories, activeCategory, onSelectCategory }: NavbarProps) {
  const { totalItems, openCart } = useCart();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const handleCategoryNav = (category: string) => {
    onSelectCategory(category);
    if (location.pathname !== '/') {
      navigate('/');
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/80 backdrop-blur-md transition-colors duration-200 dark:border-zinc-800/80 dark:bg-zinc-950/75">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Electric white brand logo */}
        <Link
          to="/"
          onClick={() => onSelectCategory('all')}
          aria-label="LuxShop Home"
          className="shrink-0 whitespace-nowrap rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-red-500"
        >
          <ElectricLogo label="LuxShop" size="md" />
        </Link>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Product categories"
          className="hidden items-center gap-6 md:flex"
        >
          <button
            type="button"
            onClick={() => handleCategoryNav('all')}
            className={`shrink-0 whitespace-nowrap border-b-2 py-1 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 ${
              location.pathname === '/' && activeCategory === 'all'
                ? 'border-zinc-900 text-zinc-950 dark:border-white dark:text-white'
                : 'border-transparent text-zinc-600 hover:border-zinc-300 hover:text-zinc-950 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:text-white'
            }`}
          >
            All Products
          </button>

          {categories.slice(0, 4).map((category) => {
            const isActive =
              location.pathname === '/' && activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => handleCategoryNav(category)}
                className={`shrink-0 whitespace-nowrap border-b-2 py-1 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 ${
                  isActive
                    ? 'border-zinc-900 text-zinc-950 dark:border-white dark:text-white'
                    : 'border-transparent text-zinc-600 hover:border-zinc-300 hover:text-zinc-950 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:text-white'
                }`}
              >
                {formatCategoryLabel(category)}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Theme switch & primary Bag action */}
        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white/90 text-zinc-700 transition-colors duration-150 hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:border-zinc-800 dark:bg-zinc-900/90 dark:text-zinc-200 dark:hover:border-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-white dark:focus-visible:outline-zinc-100"
          >
            {isDark ? (
              <Sun className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={openCart}
            aria-label={`Open shopping bag with ${totalItems} items`}
            className="inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-zinc-900 px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 dark:focus-visible:outline-white"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">Bag ({totalItems})</span>
          </button>
        </div>
      </div>
    </header>
  );
}

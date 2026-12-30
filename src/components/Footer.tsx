import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="mt-20 border-t border-zinc-200/80 bg-white/80 backdrop-blur-md transition-colors duration-200 dark:border-zinc-800/80 dark:bg-zinc-950/75">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 text-sm text-zinc-500 sm:flex-row sm:items-center sm:px-6 lg:px-8 dark:text-zinc-400">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Link
            to="/"
            className="font-display font-semibold text-zinc-900 hover:text-zinc-700 dark:text-white dark:hover:text-zinc-300"
          >
            LuxShop
          </Link>
          <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">
            ·
          </span>
          <span>© {new Date().getFullYear()} LuxShop Catalog</span>
        </div>

        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Product data retrieved dynamically from{' '}
          <a
            href="https://fakestoreapi.com/"
            target="_blank"
            rel="noreferrer"
            className="font-medium text-zinc-700 underline underline-offset-4 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white"
          >
            FakeStore API
          </a>
        </p>
      </div>
    </footer>
  );
}

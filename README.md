# LuxShop — React API Integration Product Catalog

A responsive React e-commerce product catalog that dynamically fetches products and categories from the public [FakeStore REST API](https://fakestoreapi.com/) without hardcoded product arrays.

## Features

- **Dynamic API Integration**: Fetches all products, categories, category-filtered listings, and individual product details via `fetch()`.
- **Custom `useFetch` Hook**: Manages `data`, `loading`, `error`, `AbortController` cleanup, and manual `refetch()`.
- **Light & Dark Mode**: Seamless theme toggle saved to `localStorage` with system preference fallback.
- **Interactive Particle Rays Background**: Raycast-inspired volumetric light rays, drifting particles, hover sparkles, and click ripple waves.
- **Search, Filter & Sort**:
  - Real-time search by product title
  - Dynamic category dropdown (`All Categories` + categories from `/products/categories`)
  - Minimum rating filter (`3.0+`, `4.0+`, `4.5+` stars)
  - Sorting by featured, price (low-to-high / high-to-low), and highest rating
  - Live product count (`Showing X of Y products`)
- **Responsive Grid**: 4 columns on desktop, 2 columns on tablet, and 1 column on mobile.
- **Loading, Error & Empty States**: Skeleton loader grid, retryable error alert, and empty-results state with quick filter reset.
- **Product Details Page**: Dedicated route (`/product/:id`) built with React Router, complete with description, quantity stepper, Add to Bag action, and related category items.
- **Persistent Shopping Bag**: Slide-over cart drawer with quantity steppers, item removal, subtotal, complimentary shipping threshold indicator, order confirmation summary, and `localStorage` persistence.

## Project Structure

```text
src/
├── components/
│   ├── CartDrawer.tsx       # Slide-over shopping bag & simulated checkout
│   ├── CategoryFilter.tsx   # Dynamic category dropdown
│   ├── Footer.tsx           # Footer with FakeStore API attribution
│   ├── Loader.tsx           # Responsive skeleton card grid
│   ├── Navbar.tsx           # Top bar with dynamic category navigation & bag trigger
│   ├── ProductCard.tsx      # Reusable product card component
│   ├── ProductList.tsx      # Loading, error, empty, and grid states
│   ├── RatingStars.tsx      # Accessible star rating display
│   ├── SearchBar.tsx        # Controlled real-time search input
│   └── Toast.tsx            # Add-to-bag notification toast
├── context/
│   └── CartContext.tsx      # Shopping bag state synced to localStorage
├── hooks/
│   └── useFetch.ts          # Reusable async data-fetching hook
├── pages/
│   ├── CatalogPage.tsx      # Main catalog view with search/filter/sort controls
│   └── ProductDetailPage.tsx # Individual product detail route
├── services/
│   └── productService.ts    # FakeStore REST API functions & formatters
├── types/
│   └── product.ts           # TypeScript interfaces
├── App.tsx                  # Router and application shell
├── index.css                # Tailwind CSS & typography configuration
└── main.tsx                 # React entry point
```

## API Endpoints Used

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/products` | Retrieve all products |
| `GET` | `/products/:id` | Retrieve a single product for the detail view |
| `GET` | `/products/categories` | Retrieve available product categories |
| `GET` | `/products/category/:category` | Retrieve products filtered by category |

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Start the development server**

   ```bash
   npm run dev
   ```

3. **Build for production**

   ```bash
   npm run build
   ```

4. **Type-check**

   ```bash
   npm run lint
   ```

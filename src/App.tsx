import { useState } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ParticleRays } from './components/ParticleRays';
import { Toast } from './components/Toast';
import { CartProvider } from './context/CartContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { useFetch } from './hooks/useFetch';
import { CatalogPage } from './pages/CatalogPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { getCategories } from './services/productService';

function StoreShell() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const { isDark } = useTheme();
  const { data: categoriesData, loading: categoriesLoading } = useFetch(
    (signal) => getCategories(signal),
    [],
  );

  const categories = categoriesData ?? [];

  return (
    <div className="relative min-h-screen overflow-x-clip bg-zinc-50 text-zinc-900 transition-colors duration-200 dark:bg-zinc-950 dark:text-zinc-100">
      <ParticleRays
        color={isDark ? '#ff5a47' : '#ff4d3d'}
        particleColor={isDark ? '#ff9d7a' : '#ff9270'}
        sparkle={isDark ? 1.25 : 1}
        hoverRadius={0.18}
        rippleStrength={isDark ? 1.15 : 1}
        rippleSpeed={1}
        opacity={isDark ? 1 : 0.88}
        className="fixed inset-0 z-0 h-full w-full"
      />

      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar
          categories={categories}
          activeCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />

        <div className="flex-1">
          <Routes>
            <Route
              path="/"
              element={
                <CatalogPage
                  categories={categories}
                  categoriesLoading={categoriesLoading}
                  selectedCategory={selectedCategory}
                  onCategoryChange={setSelectedCategory}
                />
              }
            />
            <Route path="/product/:id" element={<ProductDetailPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>

        <Footer />
      </div>

      <CartDrawer />
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <HashRouter>
        <CartProvider>
          <StoreShell />
        </CartProvider>
      </HashRouter>
    </ThemeProvider>
  );
}

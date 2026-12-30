import type { Product } from '../types/product';

const API_BASE_URL = 'https://fakestoreapi.com';

async function requestJson<T>(endpoint: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, { signal });

  if (!response.ok) {
    throw new Error(`Request failed (${response.status} ${response.statusText || 'Error'})`);
  }

  return response.json() as Promise<T>;
}

/**
 * Retrieve all products from GET /products
 */
export async function getAllProducts(signal?: AbortSignal): Promise<Product[]> {
  return requestJson<Product[]>('/products', signal);
}

/**
 * Retrieve a single product from GET /products/:id
 */
export async function getProductById(id: number | string, signal?: AbortSignal): Promise<Product> {
  return requestJson<Product>(`/products/${encodeURIComponent(String(id))}`, signal);
}

/**
 * Retrieve all categories from GET /products/categories
 */
export async function getCategories(signal?: AbortSignal): Promise<string[]> {
  return requestJson<string[]>('/products/categories', signal);
}

/**
 * Retrieve products belonging to a specific category from GET /products/category/:category
 */
export async function getProductsByCategory(
  category: string,
  signal?: AbortSignal,
): Promise<Product[]> {
  return requestJson<Product[]>(`/products/category/${encodeURIComponent(category)}`, signal);
}

/**
 * Retrieve a limited number of products from GET /products?limit=N
 */
export async function getLimitedProducts(limit: number, signal?: AbortSignal): Promise<Product[]> {
  return requestJson<Product[]>(`/products?limit=${encodeURIComponent(String(limit))}`, signal);
}

/**
 * Convert raw API category slug (e.g. "men's clothing") into readable title case.
 */
export function formatCategoryLabel(category: string): string {
  return category
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Format numeric price into clean USD currency string.
 */
export function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

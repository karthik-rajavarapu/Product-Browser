'use client';

import { useEffect, useState, useCallback } from 'react';
import { Product, type SortOption } from '@/lib/productService';
import ProductCard from './ProductCard';
import FilterSort from './FilterSort';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginatedResult {
  products: Product[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  version: number;
  hasMore: boolean;
}

export default function ProductsBrowser() {
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [products, setProducts] = useState<Product[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [versionSnapshot, setVersionSnapshot] = useState<number | null>(null);
  const [error, setError] = useState<string>('');
  const [sort, setSort] = useState<SortOption>({ field: 'newest', order: 'desc' });

  // Fetch categories on mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/products');
        const data = await response.json();
        setCategories(data.categories || []);
        if (data.categories && data.categories.length > 0) {
          setSelectedCategory(data.categories[0]);
        }
      } catch (err) {
        console.error('Error fetching categories:', err);
        setError('Failed to load categories');
      }
    };
    fetchCategories();
  }, []);

  // Fetch products when category, page, or sort changes
  useEffect(() => {
    if (!selectedCategory) return;

    const fetchProducts = async () => {
      setLoading(true);
      setError('');
      try {
        const params = new URLSearchParams({
          category: selectedCategory,
          page: currentPage.toString(),
          pageSize: '50',
        });

        // If we have a version snapshot, use it to maintain consistency
        if (versionSnapshot !== null) {
          params.set('version', versionSnapshot.toString());
        }

        // Add sort parameters
        params.set('sortField', sort.field);
        params.set('sortOrder', sort.order);

        const response = await fetch(`/api/products?${params}`);
        const data: PaginatedResult = await response.json();

        // Capture version on first load
        if (versionSnapshot === null) {
          setVersionSnapshot(data.version);
        }

        setProducts(data.products);
        setTotalPages(data.totalPages);

        // Reset to page 1 if we exceeded total pages
        if (currentPage > data.totalPages && data.totalPages > 0) {
          setCurrentPage(1);
        }
      } catch (err) {
        console.error('Error fetching products:', err);
        setError('Failed to load products');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [selectedCategory, currentPage, versionSnapshot, sort]);

  const handleCategoryChange = (newCategory: string) => {
    setSelectedCategory(newCategory);
    setCurrentPage(1);
    setVersionSnapshot(null);
    setProducts([]);
    setSort({ field: 'newest', order: 'desc' });
  };

  const handleSortChange = (newSort: SortOption) => {
    setSort(newSort);
    setCurrentPage(1);
  };

  const handlePreviousPage = useCallback(() => {
    setCurrentPage((prev) => Math.max(1, prev - 1));
  }, []);

  const handleNextPage = useCallback(() => {
    setCurrentPage((prev) => (prev < totalPages ? prev + 1 : prev));
  }, [totalPages]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
          <div className="space-y-3 sm:space-y-4">
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Product Browser</h1>

            {/* Category Filter */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
              <label htmlFor="category" className="text-xs sm:text-sm font-medium text-foreground">
                Category:
              </label>
              <select
                id="category"
                value={selectedCategory}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="flex-1 sm:flex-none px-3 py-2 rounded-md border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-sm"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <a
                href="/admin"
                className="sm:ml-auto px-3 sm:px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors text-xs sm:text-sm font-medium text-center"
              >
                Admin Panel
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-8">
        {error && (
          <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-800 dark:text-red-200 text-sm">
            {error}
          </div>
        )}

        {/* Sort Section */}
        {selectedCategory && (
          <div className="mb-6 sm:mb-8">
            <FilterSort
              currentSort={sort}
              onSortChange={handleSortChange}
            />
          </div>
        )}

        {/* Products Grid */}
        {loading && products.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-border border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-muted-foreground text-sm">Loading products...</p>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-4 text-xs sm:text-sm text-muted-foreground">
              Page {currentPage} of {totalPages}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 sm:gap-4 mb-6 sm:mb-8">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {/* Pagination Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 mt-6 sm:mt-8">
              <button
                onClick={handlePreviousPage}
                disabled={currentPage === 1 || loading}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-md bg-primary text-primary-foreground disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary/90 transition-colors text-sm"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>

              <div className="text-center">
                <p className="text-xs sm:text-sm text-foreground">
                  Page <span className="font-bold">{currentPage}</span> of{' '}
                  <span className="font-bold">{totalPages}</span>
                </p>
              </div>

              <button
                onClick={handleNextPage}
                disabled={currentPage >= totalPages || loading}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-3 sm:px-4 py-2 rounded-md bg-primary text-primary-foreground disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary/90 transition-colors text-sm"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

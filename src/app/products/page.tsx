'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { api, Product, Category, ApiResponse } from '@/lib/api';
import ProductCard from '@/components/ProductCard';
import { LoadingState, EmptyState, ErrorState } from '@/components/States';
import { Search, SlidersHorizontal, ArrowUpDown } from 'lucide-react';

function ProductsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialCategory = searchParams.get('categoryId') || '';
  const initialSearch = searchParams.get('search') || '';

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [sortBy, setSortBy] = useState('newest'); // newest, price-asc, price-desc, name-asc
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Sync category state with search params changes
  useEffect(() => {
    setSelectedCategory(searchParams.get('categoryId') || '');
  }, [searchParams]);

  // Fetch categories once
  useEffect(() => {
    api.get<ApiResponse<Category[]>>('/categories')
      .then((res) => {
        if (res.success) setCategories(res.data);
      })
      .catch((err) => console.error('Failed to fetch categories:', err));
  }, []);

  // Fetch products with search and category filters
  const fetchProducts = async () => {
    setIsLoading(true);
    setError(null);
    try {
      let queryStr = '?status=ACTIVE';
      if (selectedCategory) {
        queryStr += `&categoryId=${selectedCategory}`;
      }
      if (searchQuery) {
        queryStr += `&search=${encodeURIComponent(searchQuery)}`;
      }

      const res = await api.get<ApiResponse<Product[]>>(`/products${queryStr}`);
      if (res.success) {
        setProducts(res.data);
      } else {
        throw new Error(res.message || 'Failed to retrieve products');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred while loading products.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategory, searchQuery]);

  // Handle URL sync
  const updateUrlParams = (catId: string, searchVal: string) => {
    const params = new URLSearchParams();
    if (catId) params.set('categoryId', catId);
    if (searchVal) params.set('search', searchVal);
    
    router.replace(`/products?${params.toString()}`);
  };

  const handleCategoryChange = (catId: string) => {
    setSelectedCategory(catId);
    updateUrlParams(catId, searchQuery);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProducts();
    updateUrlParams(selectedCategory, searchQuery);
  };

  // Sort products locally
  const sortedProducts = [...products].sort((a, b) => {
    switch (sortBy) {
      case 'price-asc':
        return a.price - b.price;
      case 'price-desc':
        return b.price - a.price;
      case 'name-asc':
        return a.name.localeCompare(b.name);
      default:
        // newest first (sort by createdAt)
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      
      {/* Page Header */}
      <div className="border-b border-primary-dark/10 pb-6 space-y-2">
        <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-primary-dark">
          Our Sustainable Shop
        </h1>
        <p className="text-sm text-primary-dark/70">
          Clean formulations, plastic-free alternatives, and handmade artifacts.
        </p>
      </div>

      {/* Filter and Search Panel */}
      <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between bg-[#FAF9F5] p-4 border border-primary-dark/5">
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <input
            type="text"
            placeholder="Search conscious items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-primary-dark/15 pl-10 pr-4 py-2 text-sm focus:border-deep-green focus:outline-none"
          />
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-primary-dark/40" />
        </form>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Category Dropdown */}
          <div className="flex items-center space-x-2 bg-white px-3 py-2 border border-primary-dark/15 text-sm">
            <SlidersHorizontal className="h-4 w-4 text-primary-dark/60" />
            <select
              value={selectedCategory}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="bg-transparent text-primary-dark focus:outline-none text-xs font-medium cursor-pointer"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center space-x-2 bg-white px-3 py-2 border border-primary-dark/15 text-sm">
            <ArrowUpDown className="h-4 w-4 text-primary-dark/60" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent text-primary-dark focus:outline-none text-xs font-medium cursor-pointer"
            >
              <option value="newest">Newest Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Product Name (A-Z)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Products Display */}
      {isLoading ? (
        <LoadingState message="Loading our catalog..." />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchProducts} />
      ) : sortedProducts.length === 0 ? (
        <EmptyState 
          title="No products match your search"
          message="Try adjusting your keywords or clearing the category filter to find other items."
          actionText="Clear Filters"
          onAction={() => {
            setSelectedCategory('');
            setSearchQuery('');
            updateUrlParams('', '');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {sortedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
      
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<LoadingState message="Initializing catalog..." />}>
      <ProductsContent />
    </Suspense>
  );
}

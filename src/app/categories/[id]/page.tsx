'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { api, Product, Category, ApiResponse } from '@/lib/api';
import ProductCard from '@/components/ProductCard';
import { LoadingState, EmptyState, ErrorState } from '@/components/States';

export default function CategoryDetailPage() {
  const { id } = useParams();
  const [category, setCategory] = useState<Category | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCategoryDetails = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Fetch category meta
      const catRes = await api.get<ApiResponse<Category>>(`/categories/${id}`);
      if (catRes.success) {
        setCategory(catRes.data);
      }

      // Fetch products in category
      const prodRes = await api.get<ApiResponse<Product[]>>(
        `/products?categoryId=${id}&status=ACTIVE`
      );
      if (prodRes.success) {
        setProducts(prodRes.data);
      }
    } catch (err: any) {
      setError(err.message || 'Could not fetch category products.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchCategoryDetails();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (isLoading) {
    return <LoadingState message="Fetching collection..." />;
  }

  if (error || !category) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16">
        <ErrorState message={error || 'Category details could not be found.'} onRetry={fetchCategoryDetails} />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      
      {/* Category header */}
      <div className="border-b border-primary-dark/10 pb-8 space-y-4">
        <Link href="/products" className="text-xs font-semibold text-deep-green hover:underline">
          &larr; All Collections
        </Link>
        <div className="space-y-2">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-primary-dark">
            {category.name}
          </h1>
          {category.description && (
            <p className="text-sm text-primary-dark/70 max-w-2xl leading-relaxed">
              {category.description}
            </p>
          )}
        </div>
      </div>

      {/* Products list */}
      {products.length === 0 ? (
        <EmptyState
          title="Collection is empty"
          message={`No sustainable products have been registered under ${category.name} yet.`}
          actionText="Browse Shop"
          onAction={() => {
            window.location.href = '/products';
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

    </div>
  );
}

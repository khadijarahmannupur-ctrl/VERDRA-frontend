'use client';

import React, { useState, useEffect } from 'react';
import { api, Product, Review, ApiResponse } from '@/lib/api';
import { LoadingState } from '@/components/States';
import { MessageSquare, Star, Trash2, SlidersHorizontal, AlertCircle } from 'lucide-react';

export default function AdminReviewsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [isLoadingReviews, setIsLoadingReviews] = useState(false);

  useEffect(() => {
    // Fetch all products to populate the selector dropdown
    api.get<ApiResponse<Product[]>>('/products')
      .then((res) => {
        if (res.success) {
          setProducts(res.data);
          if (res.data.length > 0) {
            setSelectedProductId(res.data[0].id);
          }
        }
      })
      .catch((err) => console.error('Failed to load products for reviews page:', err))
      .finally(() => setIsLoadingProducts(false));
  }, []);

  useEffect(() => {
    if (selectedProductId) {
      setIsLoadingReviews(true);
      api.get<ApiResponse<Review[]>>(`/reviews/product/${selectedProductId}`)
        .then((res) => {
          if (res.success) {
            setReviews(res.data);
          } else {
            setReviews([]);
          }
        })
        .catch((err) => {
          console.error('Failed to load product reviews:', err);
          setReviews([]);
        })
        .finally(() => setIsLoadingReviews(false));
    }
  }, [selectedProductId]);

  const handleDeleteReview = async (reviewId: string) => {
    if (!confirm('Are you sure you want to delete this review?')) return;
    try {
      await api.delete<ApiResponse<any>>(`/reviews/${reviewId}`);
      setReviews(reviews.filter((r) => r.id !== reviewId));
      alert('Review deleted successfully');
    } catch (err: any) {
      alert(err.message || 'Failed to delete review.');
    }
  };

  if (isLoadingProducts) {
    return <LoadingState message="Loading catalog listings..." />;
  }

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="border-b border-primary-dark/10 pb-4">
        <h1 className="font-serif text-3xl font-bold tracking-tight text-primary-dark flex items-center space-x-3">
          <MessageSquare className="h-8 w-8 text-deep-green" />
          <span>Product Reviews</span>
        </h1>
        <p className="text-xs text-primary-dark/60 mt-1">Audit customer comments and moderate rating entries.</p>
      </div>

      {/* Product Select Banner */}
      <div className="bg-white p-4 border border-primary-dark/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-primary-dark/60">Select Product to Audit:</span>
        <div className="flex items-center space-x-2 bg-supporting-bg/50 px-3 py-2 border border-primary-dark/15 text-sm w-full sm:w-auto">
          <SlidersHorizontal className="h-4 w-4 text-primary-dark/60" />
          <select
            value={selectedProductId}
            onChange={(e) => setSelectedProductId(e.target.value)}
            className="bg-transparent text-primary-dark focus:outline-none text-xs font-medium cursor-pointer w-full"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Reviews list */}
      {isLoadingReviews ? (
        <LoadingState message="Loading reviews for chosen item..." />
      ) : reviews.length === 0 ? (
        <div className="text-center py-16 bg-white border border-primary-dark/5 space-y-2">
          <AlertCircle className="h-8 w-8 text-primary-dark/30 mx-auto" />
          <p className="text-sm text-primary-dark/65 italic">No reviews have been written for this product yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reviews.map((rev) => (
            <div 
              key={rev.id}
              className="bg-white border border-primary-dark/5 p-5 flex flex-col justify-between hover:shadow-md transition-shadow gap-4"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="block text-sm font-bold text-primary-dark">{rev.user?.name || 'Anonymous User'}</span>
                    <span className="text-[10px] text-primary-dark/50 font-mono">ID: {rev.id.slice(0, 8)}</span>
                  </div>
                  <span className="text-[10px] text-primary-dark/60">{new Date(rev.createdAt).toLocaleDateString()}</span>
                </div>

                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`h-3.5 w-3.5 ${i < rev.rating ? 'fill-accent-orange text-accent-orange' : 'text-primary-dark/20'}`} 
                    />
                  ))}
                </div>

                <p className="text-xs text-primary-dark/75 leading-relaxed italic bg-supporting-bg/25 p-3 border border-primary-dark/5">
                  &ldquo;{rev.comment}&rdquo;
                </p>
              </div>

              {/* Action row */}
              <div className="flex justify-end pt-2 border-t border-primary-dark/5">
                <button
                  onClick={() => handleDeleteReview(rev.id)}
                  className="p-1 text-primary-dark/40 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer flex items-center space-x-1 text-xs"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete Review</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { api, Product, Review, ApiResponse } from '@/lib/api';
import ProductCard from '@/components/ProductCard';
import { LoadingState, ErrorState } from '@/components/States';
import { Star, ShieldCheck, Award, Heart, MessageSquare, AlertCircle } from 'lucide-react';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { addToCart } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Review Form States
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  const fetchProductDetails = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Fetch product data
      const prodRes = await api.get<ApiResponse<Product>>(`/products/${id}`);
      if (prodRes.success) {
        setProduct(prodRes.data);

        // Fetch product reviews
        const reviewsRes = await api.get<ApiResponse<Review[]>>(`/reviews/product/${id}`);
        if (reviewsRes.success) {
          setReviews(reviewsRes.data);
        }

        // Fetch related products (same category)
        const relatedRes = await api.get<ApiResponse<Product[]>>(
          `/products?categoryId=${prodRes.data.categoryId}&status=ACTIVE`
        );
        if (relatedRes.success) {
          setRelatedProducts(
            relatedRes.data.filter((p) => p.id !== id).slice(0, 4)
          );
        }
      } else {
        throw new Error(prodRes.message);
      }
    } catch (err: any) {
      setError(err.message || 'Product details could not be loaded.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchProductDetails();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (isLoading) {
    return <LoadingState message="Restoring product details..." />;
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16">
        <ErrorState message={error || 'Product not found.'} onRetry={fetchProductDetails} />
      </div>
    );
  }

  const isOutOfStock = product.stock <= 0;

  const handleQuantityChange = (val: number) => {
    if (val < 1) return;
    if (val > product.stock) {
      alert(`Only ${product.stock} items left in stock.`);
      return;
    }
    setQuantity(val);
  };

  const handleAddToCart = () => {
    addToCart(product, quantity);
  };

  const handleBuyNow = () => {
    addToCart(product, quantity);
    router.push('/cart');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push('/login');
      return;
    }

    setIsSubmittingReview(true);
    setReviewError(null);

    try {
      const response = await api.post<ApiResponse<Review>>('/reviews', {
        rating,
        comment,
        productId: product.id,
      });

      if (response.success) {
        // Update reviews local array with the saved review response
        const updatedReviews = [
          {
            ...response.data,
            user: { id: user.id, name: user.name }
          },
          ...reviews,
        ];
        setReviews(updatedReviews);
        setComment('');
        setRating(5);
      } else {
        throw new Error(response.message || 'Failed to submit review');
      }
    } catch (err: any) {
      setReviewError(err.message || 'Could not submit review.');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  // Calculate average rating
  const averageRating =
    reviews.length > 0
      ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
      : '4.5';

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-16">
      
      {/* Back link */}
      <Link href="/products" className="text-xs font-semibold text-deep-green hover:underline">
        &larr; Back to Shop
      </Link>

      {/* Main product columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left column: Image */}
        <div className="lg:col-span-6 relative aspect-square overflow-hidden bg-white border border-primary-dark/5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.image || 'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=1000&auto=format&fit=crop&q=80'}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        </div>

        {/* Right column: Info details */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-deep-green">
              {product.category?.name || 'Sustainable Living'}
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-primary-dark tracking-tight">
              {product.name}
            </h1>
            
            {/* Rating summary */}
            <div className="flex items-center space-x-2">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < Math.floor(Number(averageRating))
                        ? 'fill-accent-orange text-accent-orange'
                        : 'text-primary-dark/20'
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs font-medium text-primary-dark/80">
                {averageRating} ({reviews.length} customer reviews)
              </span>
            </div>

            <span className="block font-serif text-2xl font-bold text-primary-dark">
              ${product.price.toFixed(2)}
            </span>

            <p className="text-sm text-primary-dark/75 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* Sustainability parameters */}
          <div className="border-y border-primary-dark/10 py-6 grid grid-cols-2 gap-4">
            <div className="flex items-start space-x-2">
              <ShieldCheck className="h-5 w-5 text-deep-green mt-0.5" />
              <div>
                <span className="block text-xs font-semibold text-primary-dark">Carbon Offset</span>
                <span className="text-[10px] text-primary-dark/60">Fully offset logistic path</span>
              </div>
            </div>
            <div className="flex items-start space-x-2">
              <Award className="h-5 w-5 text-deep-green mt-0.5" />
              <div>
                <span className="block text-xs font-semibold text-primary-dark">GOTS Certified</span>
                <span className="text-[10px] text-primary-dark/60">100% Organic natural base</span>
              </div>
            </div>
          </div>

          {/* Stock and Purchase controls */}
          <div className="space-y-4">
            <div className="flex items-center space-x-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-primary-dark/50">Stock Status</span>
              {isOutOfStock ? (
                <span className="text-xs font-bold text-red-600 uppercase">Out of Stock</span>
              ) : (
                <span className="text-xs font-bold text-green-700 uppercase">
                  Available ({product.stock} items remaining)
                </span>
              )}
            </div>

            {!isOutOfStock && (
              <div className="flex items-center space-x-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-primary-dark/50">Quantity</span>
                <div className="flex items-center border border-primary-dark/15">
                  <button
                    onClick={() => handleQuantityChange(quantity - 1)}
                    className="px-3 py-1.5 hover:bg-soft-cream/30 text-primary-dark font-medium cursor-pointer"
                  >
                    -
                  </button>
                  <span className="px-4 text-sm font-semibold">{quantity}</span>
                  <button
                    onClick={() => handleQuantityChange(quantity + 1)}
                    className="px-3 py-1.5 hover:bg-soft-cream/30 text-primary-dark font-medium cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className={`btn-secondary flex-1 py-3 text-center ${
                  isOutOfStock ? 'opacity-50 cursor-not-allowed border-gray-300' : 'cursor-pointer'
                }`}
              >
                Add to Cart
              </button>
              <button
                onClick={handleBuyNow}
                disabled={isOutOfStock}
                className={`btn-primary flex-1 py-3 text-center ${
                  isOutOfStock ? 'opacity-50 cursor-not-allowed bg-gray-400 hover:bg-gray-400' : 'cursor-pointer'
                }`}
              >
                Buy Now
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews section */}
      <section className="border-t border-primary-dark/10 pt-16">
        <h2 className="font-serif text-2xl font-bold text-primary-dark mb-8 flex items-center space-x-2">
          <MessageSquare className="h-5 w-5 text-deep-green" />
          <span>Product Reviews ({reviews.length})</span>
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Write a review */}
          <div className="lg:col-span-5 bg-white border border-primary-dark/5 p-6 space-y-4">
            <h3 className="font-serif text-lg font-semibold text-primary-dark">Leave a review</h3>
            
            {user ? (
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-primary-dark/60 uppercase">Rating</label>
                  <select
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="mt-1 w-full bg-supporting-bg border border-primary-dark/15 p-2 text-sm focus:border-deep-green focus:outline-none cursor-pointer"
                  >
                    <option value="5">5 Stars (Excellent)</option>
                    <option value="4">4 Stars (Very Good)</option>
                    <option value="3">3 Stars (Average)</option>
                    <option value="2">2 Stars (Poor)</option>
                    <option value="1">1 Star (Very Bad)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-primary-dark/60 uppercase">Comment</label>
                  <textarea
                    rows={4}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your experience using this conscious product..."
                    required
                    className="mt-1 w-full bg-supporting-bg border border-primary-dark/15 p-2 text-sm focus:border-deep-green focus:outline-none"
                  ></textarea>
                </div>

                {reviewError && (
                  <div className="flex items-center space-x-2 text-red-600 bg-red-50 p-2 text-xs">
                    <AlertCircle className="h-4 w-4" />
                    <span>{reviewError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmittingReview}
                  className="btn-primary w-full py-2.5 text-sm cursor-pointer"
                >
                  {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            ) : (
              <div className="text-center py-6 space-y-3">
                <p className="text-xs text-primary-dark/60">You must be logged in to write a review.</p>
                <Link href="/login" className="btn-secondary !py-1.5 !px-3 text-xs inline-block">
                  Login Now
                </Link>
              </div>
            )}
          </div>

          {/* Reviews list */}
          <div className="lg:col-span-7 space-y-6 max-h-[500px] overflow-y-auto pr-2">
            {reviews.length === 0 ? (
              <p className="text-sm italic text-primary-dark/50 py-8">Be the first to review this product.</p>
            ) : (
              reviews.map((rev) => (
                <div key={rev.id} className="border-b border-primary-dark/10 pb-6 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-primary-dark">
                      {rev.user?.name || 'Anonymous User'}
                    </span>
                    <span className="text-[10px] text-primary-dark/55">
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3 w-3 ${
                          i < rev.rating
                            ? 'fill-accent-orange text-accent-orange'
                            : 'text-primary-dark/20'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-primary-dark/75 leading-relaxed italic">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="border-t border-primary-dark/10 pt-16 space-y-8">
          <h2 className="font-serif text-2xl font-bold text-primary-dark">Related Sustainable Products</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

    </div>
  );
}

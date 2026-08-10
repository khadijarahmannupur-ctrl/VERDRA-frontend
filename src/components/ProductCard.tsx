'use client';

import React from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { Product } from '@/lib/api';
import { Star, ShoppingCart, Eye } from 'lucide-react';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart } = useCart();
  const isOutOfStock = product.stock <= 0;

  // Render stars based on rating
  const renderStars = () => {
    // For featured reviews/ratings, calculate average if review array is loaded
    let avgRating = 4.5; // default fallback if no reviews
    if (product.reviews && product.reviews.length > 0) {
      const sum = product.reviews.reduce((acc, r) => acc + r.rating, 0);
      avgRating = sum / product.reviews.length;
    }

    return (
      <div className="flex items-center space-x-1">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={`h-3.5 w-3.5 ${
              i < Math.floor(avgRating)
                ? 'fill-accent-orange text-accent-orange'
                : 'text-primary-dark/20'
            }`}
          />
        ))}
        <span className="text-xs text-primary-dark/60 ml-1">
          {product.reviews && product.reviews.length > 0
            ? `(${product.reviews.length})`
            : '(4)'}
        </span>
      </div>
    );
  };

  return (
    <div className="group relative flex flex-col border border-primary-dark/5 bg-white p-3 transition-all duration-300 hover:shadow-lg hover:border-primary-dark/10">
      
      {/* Product Image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-supporting-bg">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.image || 'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=500&auto=format&fit=crop&q=80'}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            // Fallback image in case of load failure
            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=500&auto=format&fit=crop&q=80';
          }}
        />
        
        {/* Stock status badge overlay */}
        {isOutOfStock ? (
          <div className="absolute top-2 left-2 bg-red-600 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
            Out of Stock
          </div>
        ) : product.stock < 5 ? (
          <div className="absolute top-2 left-2 bg-accent-orange px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
            Low Stock ({product.stock})
          </div>
        ) : null}
      </div>

      {/* Product Info */}
      <div className="mt-4 flex flex-1 flex-col">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-deep-green">
          {product.category?.name || 'Sustainable'}
        </span>
        <Link href={`/products/${product.id}`} className="mt-1 group-hover:text-deep-green">
          <h3 className="font-serif text-base font-semibold text-primary-dark line-clamp-1 transition-colors">
            {product.name}
          </h3>
        </Link>
        
        {/* Rating */}
        <div className="mt-2">{renderStars()}</div>

        <p className="mt-2 text-sm text-primary-dark/70 line-clamp-2 flex-1">
          {product.description}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-primary-dark/5 pt-3">
          <span className="font-serif text-lg font-bold text-primary-dark">
            ${product.price.toFixed(2)}
          </span>

          <div className="flex space-x-2">
            <Link 
              href={`/products/${product.id}`}
              className="p-2 border border-primary-dark/10 hover:bg-soft-cream/30 text-primary-dark/80 hover:text-deep-green transition-colors"
              title="View Details"
            >
              <Eye className="h-4.5 w-4.5" />
            </Link>
            
            <button
              onClick={() => !isOutOfStock && addToCart(product)}
              disabled={isOutOfStock}
              className={`p-2 border transition-colors cursor-pointer ${
                isOutOfStock
                  ? 'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed'
                  : 'border-deep-green bg-deep-green text-white hover:bg-primary-dark hover:border-primary-dark'
              }`}
              title={isOutOfStock ? 'Out of stock' : 'Add to Cart'}
            >
              <ShoppingCart className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

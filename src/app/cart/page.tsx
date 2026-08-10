'use client';

import React from 'react';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { Trash2, Plus, Minus, ArrowRight, ShoppingCart } from 'lucide-react';

export default function CartPage() {
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    subtotal,
    deliveryCharge,
    total,
  } = useCart();

  if (cartItems.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center space-y-6">
        <div className="inline-flex h-16 w-16 items-center justify-center bg-soft-cream/30 text-deep-green">
          <ShoppingCart className="h-8 w-8" />
        </div>
        <h1 className="font-serif text-3xl font-bold text-primary-dark">Your Cart is Empty</h1>
        <p className="text-sm text-primary-dark/65 max-w-sm mx-auto">
          It looks like you haven&apos;t added any sustainable goods to your cart yet. Let&apos;s change that!
        </p>
        <Link href="/products" className="btn-primary inline-block">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-8">
      <h1 className="font-serif text-3xl font-bold tracking-tight text-primary-dark">
        Your Shopping Cart
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Cart items list */}
        <div className="lg:col-span-8 space-y-4">
          {cartItems.map((item) => (
            <div
              key={item.product.id}
              className="flex flex-col sm:flex-row items-start sm:items-center justify-between border border-primary-dark/5 bg-white p-4 gap-4"
            >
              {/* Product Info */}
              <div className="flex items-center space-x-4">
                <div className="h-20 w-20 flex-shrink-0 overflow-hidden bg-supporting-bg">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.product.image || 'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=200&auto=format&fit=crop&q=80'}
                    alt={item.product.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <h3 className="font-serif text-sm font-semibold text-primary-dark">
                    {item.product.name}
                  </h3>
                  <span className="text-xs text-deep-green font-medium">
                    {item.product.category?.name || 'Sustainable'}
                  </span>
                  <span className="block text-xs font-semibold text-primary-dark/80 mt-1">
                    ${item.product.price.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Quantity Controls & Delete */}
              <div className="flex items-center justify-between w-full sm:w-auto gap-8">
                <div className="flex items-center border border-primary-dark/15">
                  <button
                    onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                    className="px-2.5 py-1 hover:bg-soft-cream/30 text-primary-dark cursor-pointer"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="px-3 text-xs font-semibold">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                    className="px-2.5 py-1 hover:bg-soft-cream/30 text-primary-dark cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>

                <div className="flex items-center space-x-6">
                  <span className="font-serif text-sm font-bold text-primary-dark">
                    ${(item.product.price * item.quantity).toFixed(2)}
                  </span>
                  <button
                    onClick={() => removeFromCart(item.product.id)}
                    className="text-primary-dark/40 hover:text-red-600 transition-colors cursor-pointer"
                    title="Remove item"
                  >
                    <Trash2 className="h-4.5 w-4.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary Card */}
        <div className="lg:col-span-4 bg-white border border-primary-dark/5 p-6 space-y-6">
          <h2 className="font-serif text-lg font-bold text-primary-dark">Order Summary</h2>
          
          <div className="space-y-3.5 text-sm border-b border-primary-dark/10 pb-4">
            <div className="flex justify-between text-primary-dark/75">
              <span>Subtotal</span>
              <span className="font-semibold">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-primary-dark/75">
              <span>Carbon-Neutral Delivery</span>
              <span className="font-semibold">${deliveryCharge.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex justify-between text-base font-bold text-primary-dark">
            <span>Total</span>
            <span className="font-serif">${total.toFixed(2)}</span>
          </div>

          <div className="space-y-3 pt-2">
            <Link
              href="/checkout"
              className="btn-primary w-full py-3 text-center justify-center text-sm cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
            <Link
              href="/products"
              className="btn-secondary w-full py-3 text-center justify-center text-sm cursor-pointer"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

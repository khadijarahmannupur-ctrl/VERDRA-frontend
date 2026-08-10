'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { api, ApiResponse, Order } from '@/lib/api';
import { AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function CheckoutPage() {
  const { user, isLoading: authLoading } = useAuth();
  const { cartItems, subtotal, deliveryCharge, total, clearCart } = useCart();
  const router = useRouter();

  // Form Fields
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');

  // UI States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  // Protected route check
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login?redirect=/checkout');
    }
  }, [user, authLoading, router]);

  // Cart empty check
  useEffect(() => {
    if (!authLoading && user && cartItems.length === 0 && !isSuccess) {
      router.push('/products');
    }
  }, [cartItems, user, authLoading, isSuccess, router]);

  if (authLoading || !user) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-sm text-primary-dark/60 font-medium animate-pulse">Authenticating checkout session...</p>
      </div>
    );
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      // Aggregate shipping inputs into a single string as required by the backend schema
      const aggregatedAddress = `${fullName} | Phone: ${phone} | Addr: ${address}, ${city}, ${postalCode}`;

      // Format items array for backend request body: { productId: string, quantity: number }[]
      const orderItems = cartItems.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
      }));

      const response = await api.post<ApiResponse<Order>>('/orders', {
        shippingAddress: aggregatedAddress,
        items: orderItems,
      });

      if (response.success) {
        setCreatedOrder(response.data);
        setIsSuccess(true);
        clearCart();
      } else {
        throw new Error(response.message || 'Failed to place order.');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred while creating your order.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess && createdOrder) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center space-y-6">
        <div className="inline-flex h-16 w-16 items-center justify-center bg-green-100 text-green-700 rounded-full">
          <CheckCircle className="h-8 w-8" />
        </div>
        <h1 className="font-serif text-3xl font-bold text-primary-dark">Order Placed Successfully!</h1>
        <p className="text-sm text-primary-dark/65 max-w-sm mx-auto leading-relaxed">
          Thank you for choosing Verdra. Your order has been registered and is pending packaging.
        </p>
        <div className="bg-white border border-primary-dark/5 p-4 text-left text-xs space-y-2">
          <div><span className="font-semibold">Order ID:</span> {createdOrder.id}</div>
          <div><span className="font-semibold">Total Amount:</span> ${createdOrder.totalAmount.toFixed(2)}</div>
          <div><span className="font-semibold">Estimated Delivery:</span> 3 - 5 business days</div>
        </div>
        <div className="pt-4 flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/dashboard/orders" className="btn-primary text-sm">
            View My Orders
          </Link>
          <Link href="/products" className="btn-secondary text-sm">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      {/* Back link */}
      <Link href="/cart" className="inline-flex items-center text-xs font-semibold text-deep-green hover:underline">
        <ArrowLeft className="h-3.5 w-3.5 mr-1" />
        <span>Back to Cart</span>
      </Link>

      <h1 className="font-serif text-3xl font-bold tracking-tight text-primary-dark">
        Secure Checkout
      </h1>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Shipping Form */}
        <div className="lg:col-span-7 bg-white border border-primary-dark/5 p-6 space-y-6">
          <h2 className="font-serif text-lg font-bold text-primary-dark border-b border-primary-dark/10 pb-3">
            Shipping Information
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="fullName" className="block text-xs font-semibold uppercase tracking-wider text-primary-dark/60">
                Full Name
              </label>
              <input
                id="fullName"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1.5 w-full bg-supporting-bg border border-primary-dark/15 px-3 py-2 text-sm focus:border-deep-green focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="phone" className="block text-xs font-semibold uppercase tracking-wider text-primary-dark/60">
                Phone Number
              </label>
              <input
                id="phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1.5 w-full bg-supporting-bg border border-primary-dark/15 px-3 py-2 text-sm focus:border-deep-green focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="address" className="block text-xs font-semibold uppercase tracking-wider text-primary-dark/60">
                Street Address
              </label>
              <input
                id="address"
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="mt-1.5 w-full bg-supporting-bg border border-primary-dark/15 px-3 py-2 text-sm focus:border-deep-green focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="city" className="block text-xs font-semibold uppercase tracking-wider text-primary-dark/60">
                City
              </label>
              <input
                id="city"
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1.5 w-full bg-supporting-bg border border-primary-dark/15 px-3 py-2 text-sm focus:border-deep-green focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="postalCode" className="block text-xs font-semibold uppercase tracking-wider text-primary-dark/60">
                Postal Code
              </label>
              <input
                id="postalCode"
                type="text"
                required
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="mt-1.5 w-full bg-supporting-bg border border-primary-dark/15 px-3 py-2 text-sm focus:border-deep-green focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-primary-dark/10">
            <h3 className="font-serif text-base font-bold text-primary-dark">Payment Method</h3>
            <div className="space-y-3">
              <label className="flex items-center space-x-3 p-3 bg-supporting-bg/50 border border-deep-green cursor-pointer">
                <input type="radio" defaultChecked className="text-deep-green focus:ring-deep-green h-4 w-4" />
                <div>
                  <span className="block text-sm font-semibold text-primary-dark">Cash on Delivery</span>
                  <span className="block text-[10px] text-primary-dark/65">Pay with cash upon delivery package arrival.</span>
                </div>
              </label>
              <div className="flex items-center space-x-3 p-3 bg-gray-50 border border-gray-100 opacity-50 cursor-not-allowed">
                <input type="radio" disabled className="text-gray-400 h-4 w-4" />
                <div>
                  <span className="block text-sm font-semibold text-gray-500">Credit/Debit Card</span>
                  <span className="block text-[10px] text-gray-400">Temporarily disabled for card updates.</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Order Summary Summary Panel */}
        <div className="lg:col-span-5 bg-white border border-primary-dark/5 p-6 space-y-6">
          <h2 className="font-serif text-lg font-bold text-primary-dark border-b border-primary-dark/10 pb-3">
            Your Order Summary
          </h2>

          <div className="max-h-[220px] overflow-y-auto space-y-3.5 pr-2">
            {cartItems.map((item) => (
              <div key={item.product.id} className="flex justify-between items-center text-xs">
                <span className="text-primary-dark/80 line-clamp-1 flex-1 pr-4">
                  {item.product.name} <span className="font-semibold text-deep-green">x{item.quantity}</span>
                </span>
                <span className="font-serif font-bold text-primary-dark">
                  ${(item.product.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-3 text-xs border-y border-primary-dark/10 py-4">
            <div className="flex justify-between text-primary-dark/70">
              <span>Subtotal</span>
              <span className="font-semibold">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-primary-dark/70">
              <span>Delivery fee</span>
              <span className="font-semibold">${deliveryCharge.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex justify-between text-base font-bold text-primary-dark">
            <span>Total</span>
            <span className="font-serif text-lg text-deep-green">${total.toFixed(2)}</span>
          </div>

          {error && (
            <div className="flex items-center space-x-2 text-red-600 bg-red-50 p-2.5 text-xs">
              <AlertCircle className="h-4 w-4" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full py-3 justify-center text-sm cursor-pointer"
          >
            {isSubmitting ? 'Processing Order...' : 'Place Order'}
          </button>
        </div>
      </form>
    </div>
  );
}

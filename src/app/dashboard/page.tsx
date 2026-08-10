'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { api, Order, ApiResponse } from '@/lib/api';
import StatusBadge from '@/components/StatusBadge';
import { LoadingState } from '@/components/States';
import { ShoppingBag, FileText, ArrowRight, User, Package, Calendar } from 'lucide-react';

export default function UserDashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const { cartCount } = useCart();
  const router = useRouter();

  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login?redirect=/dashboard');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      // Fetch user's orders
      api.get<ApiResponse<Order[]>>('/orders')
        .then((res) => {
          if (res.success) {
            setOrders(res.data);
          }
        })
        .catch((err) => console.error('Failed to retrieve user orders:', err))
        .finally(() => setIsLoading(false));
    }
  }, [user]);

  if (authLoading || !user) {
    return <LoadingState message="Connecting to your dashboard..." />;
  }

  // Calculate order metrics
  const totalOrdersCount = orders.length;
  const pendingOrdersCount = orders.filter((o) => o.status === 'PENDING').length;
  const completedOrdersCount = orders.filter((o) => o.status === 'DELIVERED').length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      
      {/* Welcome Banner */}
      <div className="bg-white border border-primary-dark/5 p-6 sm:p-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-deep-green">Member Portal</span>
          <h1 className="font-serif text-3xl font-bold tracking-tight text-primary-dark">
            Hello, {user.name}
          </h1>
          <p className="text-xs text-primary-dark/65">
            Manage your sustainable shopping details, orders, and eco reviews.
          </p>
        </div>
        <span className="rounded bg-soft-cream/40 px-3 py-1 text-xs font-semibold text-deep-green border border-soft-cream">
          {user.email}
        </span>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-white border border-primary-dark/5 p-5 space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-primary-dark/50">Total Orders</span>
          <span className="block font-serif text-3xl font-bold text-primary-dark">{totalOrdersCount}</span>
        </div>
        <div className="bg-white border border-primary-dark/5 p-5 space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-primary-dark/50">Pending Shipments</span>
          <span className="block font-serif text-3xl font-bold text-accent-orange">{pendingOrdersCount}</span>
        </div>
        <div className="bg-white border border-primary-dark/5 p-5 space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-primary-dark/50">Delivered Orders</span>
          <span className="block font-serif text-3xl font-bold text-deep-green">{completedOrdersCount}</span>
        </div>
        <div className="bg-white border border-primary-dark/5 p-5 space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-primary-dark/50">Cart Essentials</span>
          <span className="block font-serif text-3xl font-bold text-primary-dark">{cartCount} items</span>
        </div>
      </div>

      {/* Main Grid: Recent Orders vs Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Recent Orders */}
        <div className="lg:col-span-8 bg-white border border-primary-dark/5 p-6 space-y-6">
          <div className="flex justify-between items-center border-b border-primary-dark/10 pb-3">
            <h2 className="font-serif text-lg font-bold text-primary-dark">Recent Orders</h2>
            <Link href="/dashboard/orders" className="text-xs font-semibold text-deep-green hover:underline">
              View All Orders &rarr;
            </Link>
          </div>

          {isLoading ? (
            <LoadingState message="Fetching recent orders..." />
          ) : orders.length === 0 ? (
            <div className="text-center py-10 space-y-3">
              <Package className="h-8 w-8 text-primary-dark/25 mx-auto" />
              <p className="text-xs text-primary-dark/60">You have not placed any orders yet.</p>
              <Link href="/products" className="btn-secondary !py-1.5 !px-3 text-xs inline-block">
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.slice(0, 4).map((order) => (
                <div 
                  key={order.id} 
                  className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 border border-primary-dark/5 bg-supporting-bg/30 gap-4"
                >
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-primary-dark block font-mono">
                      Order ID: {order.id.slice(0, 8)}...
                    </span>
                    <div className="flex items-center space-x-2 text-[10px] text-primary-dark/60">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                      <span>&bull;</span>
                      <span>{order.orderItems.length} items</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-6 w-full sm:w-auto justify-between sm:justify-end">
                    <span className="font-serif text-sm font-bold text-primary-dark">
                      ${order.totalAmount.toFixed(2)}
                    </span>
                    <StatusBadge status={order.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="lg:col-span-4 bg-white border border-primary-dark/5 p-6 space-y-6">
          <h2 className="font-serif text-lg font-bold text-primary-dark border-b border-primary-dark/10 pb-3">
            Quick Actions
          </h2>

          <div className="flex flex-col space-y-3">
            <Link 
              href="/products" 
              className="flex items-center justify-between p-3 border border-primary-dark/5 hover:bg-soft-cream/25 text-sm font-medium text-primary-dark transition-colors"
            >
              <span className="flex items-center space-x-3">
                <ShoppingBag className="h-4.5 w-4.5 text-deep-green" />
                <span>Browse Products</span>
              </span>
              <ArrowRight className="h-4 w-4 text-primary-dark/40" />
            </Link>

            <Link 
              href="/dashboard/orders" 
              className="flex items-center justify-between p-3 border border-primary-dark/5 hover:bg-soft-cream/25 text-sm font-medium text-primary-dark transition-colors"
            >
              <span className="flex items-center space-x-3">
                <FileText className="h-4.5 w-4.5 text-deep-green" />
                <span>View Orders History</span>
              </span>
              <ArrowRight className="h-4 w-4 text-primary-dark/40" />
            </Link>

            <Link 
              href="/cart" 
              className="flex items-center justify-between p-3 border border-primary-dark/5 hover:bg-soft-cream/25 text-sm font-medium text-primary-dark transition-colors"
            >
              <span className="flex items-center space-x-3">
                <ShoppingBag className="h-4.5 w-4.5 text-deep-green" />
                <span>Go to Shopping Cart</span>
              </span>
              <ArrowRight className="h-4 w-4 text-primary-dark/40" />
            </Link>

            <Link 
              href="/dashboard/profile" 
              className="flex items-center justify-between p-3 border border-primary-dark/5 hover:bg-soft-cream/25 text-sm font-medium text-primary-dark transition-colors"
            >
              <span className="flex items-center space-x-3">
                <User className="h-4.5 w-4.5 text-deep-green" />
                <span>Update My Profile</span>
              </span>
              <ArrowRight className="h-4 w-4 text-primary-dark/40" />
            </Link>
          </div>
        </div>

      </div>

    </div>
  );
}

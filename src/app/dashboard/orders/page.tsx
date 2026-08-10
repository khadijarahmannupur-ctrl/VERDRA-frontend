'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { api, Order, ApiResponse } from '@/lib/api';
import StatusBadge from '@/components/StatusBadge';
import { LoadingState } from '@/components/States';
import { ArrowLeft, Calendar, FileText, ChevronDown, ChevronUp, Package } from 'lucide-react';

export default function OrdersHistoryPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();

  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login?redirect=/dashboard/orders');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      api.get<ApiResponse<Order[]>>('/orders')
        .then((res) => {
          if (res.success) {
            setOrders(res.data);
          }
        })
        .catch((err) => console.error('Failed to fetch orders:', err))
        .finally(() => setIsLoading(false));
    }
  }, [user]);

  if (authLoading || !user) {
    return <LoadingState message="Loading your order logs..." />;
  }

  const toggleExpandOrder = (orderId: string) => {
    setExpandedOrderId(expandedOrderId === orderId ? null : orderId);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      {/* Header breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-primary-dark/10 pb-6">
        <div className="space-y-1">
          <Link href="/dashboard" className="inline-flex items-center text-xs font-semibold text-deep-green hover:underline mb-1">
            <ArrowLeft className="h-3.5 w-3.5 mr-1" />
            <span>Back to Dashboard</span>
          </Link>
          <h1 className="font-serif text-3xl font-bold tracking-tight text-primary-dark">
            My Orders History
          </h1>
        </div>
        <span className="text-xs text-primary-dark/65">
          Showing {orders.length} orders
        </span>
      </div>

      {isLoading ? (
        <LoadingState message="Loading orders..." />
      ) : orders.length === 0 ? (
        <div className="text-center py-20 bg-white border border-primary-dark/5 space-y-4">
          <Package className="h-10 w-10 text-primary-dark/20 mx-auto" />
          <h2 className="font-serif text-lg font-bold text-primary-dark">No orders found</h2>
          <p className="text-sm text-primary-dark/65 max-w-xs mx-auto">
            You haven&apos;t placed any orders yet. Check out our collection of eco-friendly goods!
          </p>
          <Link href="/products" className="btn-primary inline-block text-xs">
            Shop Now
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const isExpanded = expandedOrderId === order.id;
            return (
              <div 
                key={order.id}
                className="border border-primary-dark/5 bg-white overflow-hidden shadow-sm"
              >
                {/* Header Summary Card */}
                <div 
                  onClick={() => toggleExpandOrder(order.id)}
                  className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-5 cursor-pointer hover:bg-supporting-bg/20 transition-colors gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center space-x-2.5">
                      <span className="text-sm font-semibold text-primary-dark font-mono">
                        #{order.id.slice(0, 8).toUpperCase()}
                      </span>
                      <StatusBadge status={order.status} />
                    </div>
                    <div className="flex items-center space-x-3 text-[11px] text-primary-dark/60">
                      <span className="flex items-center space-x-1">
                        <Calendar className="h-3.5 w-3.5" />
                        <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                      </span>
                      <span>&bull;</span>
                      <span>{order.orderItems.length} items</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-6 w-full sm:w-auto justify-between sm:justify-end">
                    <div className="text-left sm:text-right">
                      <span className="block text-[10px] uppercase font-semibold tracking-wider text-primary-dark/40">Total</span>
                      <span className="font-serif text-base font-bold text-primary-dark">
                        ${order.totalAmount.toFixed(2)}
                      </span>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="h-5 w-5 text-primary-dark/40" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-primary-dark/40" />
                    )}
                  </div>
                </div>

                {/* Collapsible Details */}
                {isExpanded && (
                  <div className="border-t border-primary-dark/5 bg-[#FAF9F5]/40 p-5 space-y-6 animate-fade-in">
                    
                    {/* Items table */}
                    <div className="space-y-3.5">
                      <h3 className="text-xs font-semibold uppercase tracking-wider text-primary-dark/50 flex items-center space-x-2">
                        <FileText className="h-4 w-4" />
                        <span>Ordered Items</span>
                      </h3>
                      
                      <div className="space-y-3">
                        {order.orderItems.map((item) => (
                          <div 
                            key={item.id}
                            className="flex items-center justify-between bg-white border border-primary-dark/5 p-3"
                          >
                            <div className="flex items-center space-x-3">
                              <div className="h-12 w-12 flex-shrink-0 overflow-hidden bg-supporting-bg">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={item.product?.image || 'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=100&auto=format&fit=crop&q=80'}
                                  alt={item.product?.name}
                                  className="h-full w-full object-cover"
                                />
                              </div>
                              <div>
                                <span className="block text-xs font-bold text-primary-dark line-clamp-1">{item.product?.name}</span>
                                <span className="text-[10px] text-primary-dark/60">
                                  ${item.price.toFixed(2)} x {item.quantity}
                                </span>
                              </div>
                            </div>

                            <span className="font-serif text-xs font-bold text-primary-dark pr-2">
                              ${(item.price * item.quantity).toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Shipping and Delivery summary */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-primary-dark/5 text-xs text-primary-dark/70">
                      <div className="space-y-1.5">
                        <span className="block font-semibold text-primary-dark">Shipping Address details</span>
                        <p className="leading-relaxed bg-white border border-primary-dark/5 p-3 italic">
                          {order.shippingAddress}
                        </p>
                      </div>
                      <div className="space-y-1.5">
                        <span className="block font-semibold text-primary-dark">Order metadata</span>
                        <div className="bg-white border border-primary-dark/5 p-3 space-y-1.5">
                          <div><span className="font-semibold">Placed on:</span> {new Date(order.createdAt).toLocaleString()}</div>
                          <div><span className="font-semibold">Status:</span> {order.status}</div>
                          <div><span className="font-semibold">Delivery Charge:</span> Included ($15.00 Flat rate)</div>
                        </div>
                      </div>
                    </div>

                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import { api, Product, Category, Order, User, ApiResponse } from '@/lib/api';
import { LoadingState } from '@/components/States';
import StatusBadge from '@/components/StatusBadge';
import { LayoutDashboard, ShoppingBag, FolderTree, ClipboardList, Users, DollarSign, Clock } from 'lucide-react';

export default function AdminOverviewPage() {
  const [productsCount, setProductsCount] = useState(0);
  const [categoriesCount, setCategoriesCount] = useState(0);
  const [orders, setOrders] = useState<Order[]>([]);
  const [usersCount, setUsersCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAdminStats = async () => {
      try {
        // Fetch products
        const productsRes = await api.get<ApiResponse<Product[]>>('/products');
        if (productsRes.success) setProductsCount(productsRes.data.length);

        // Fetch categories
        const categoriesRes = await api.get<ApiResponse<Category[]>>('/categories');
        if (categoriesRes.success) setCategoriesCount(categoriesRes.data.length);

        // Fetch users (requires admin)
        const usersRes = await api.get<ApiResponse<User[]>>('/users');
        if (usersRes.success) setUsersCount(usersRes.data.length);

        // Fetch orders
        const ordersRes = await api.get<ApiResponse<Order[]>>('/orders');
        if (ordersRes.success) setOrders(ordersRes.data);

      } catch (err) {
        console.error('Failed to load admin stats:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAdminStats();
  }, []);

  if (isLoading) {
    return <LoadingState message="Fetching system status metrics..." />;
  }

  // Calculate metrics
  const totalOrdersCount = orders.length;
  const pendingOrdersCount = orders.filter(o => o.status === 'PENDING').length;
  const activeOrders = orders.filter(o => o.status !== 'CANCELLED');
  const totalRevenue = activeOrders.reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="space-y-10">
      
      {/* Title */}
      <div className="border-b border-primary-dark/10 pb-4">
        <h1 className="font-serif text-3xl font-bold tracking-tight text-primary-dark flex items-center space-x-3">
          <LayoutDashboard className="h-8 w-8 text-deep-green" />
          <span>Dashboard Overview</span>
        </h1>
        <p className="text-xs text-primary-dark/60 mt-1">Real-time health check on your sustainable shop marketplace.</p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        
        {/* Revenue */}
        <div className="bg-white border border-primary-dark/5 p-6 flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary-dark/50 block">Total Revenue</span>
            <span className="font-serif text-3xl font-bold text-deep-green">${totalRevenue.toFixed(2)}</span>
          </div>
          <div className="h-12 w-12 rounded-full bg-green-50 flex items-center justify-center text-deep-green border border-green-100">
            <DollarSign className="h-6 w-6" />
          </div>
        </div>

        {/* Pending Orders */}
        <div className="bg-white border border-primary-dark/5 p-6 flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary-dark/50 block">Pending Orders</span>
            <span className="font-serif text-3xl font-bold text-accent-orange">{pendingOrdersCount} / {totalOrdersCount}</span>
          </div>
          <div className="h-12 w-12 rounded-full bg-amber-50 flex items-center justify-center text-accent-orange border border-amber-100">
            <Clock className="h-6 w-6" />
          </div>
        </div>

        {/* User metrics */}
        <div className="bg-white border border-primary-dark/5 p-6 flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary-dark/50 block">Registered Customers</span>
            <span className="font-serif text-3xl font-bold text-primary-dark">{usersCount}</span>
          </div>
          <div className="h-12 w-12 rounded-full bg-slate-50 flex items-center justify-center text-primary-dark/70 border border-slate-100">
            <Users className="h-6 w-6" />
          </div>
        </div>

        {/* Products */}
        <div className="bg-white border border-primary-dark/5 p-6 flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary-dark/50 block">Products Catalog</span>
            <span className="font-serif text-3xl font-bold text-primary-dark">{productsCount} items</span>
          </div>
          <div className="h-12 w-12 rounded-full bg-stone-50 flex items-center justify-center text-primary-dark/70 border border-stone-100">
            <ShoppingBag className="h-6 w-6" />
          </div>
        </div>

        {/* Categories */}
        <div className="bg-white border border-primary-dark/5 p-6 flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary-dark/50 block">Active Categories</span>
            <span className="font-serif text-3xl font-bold text-primary-dark">{categoriesCount} collections</span>
          </div>
          <div className="h-12 w-12 rounded-full bg-stone-50 flex items-center justify-center text-primary-dark/70 border border-stone-100">
            <FolderTree className="h-6 w-6" />
          </div>
        </div>

        {/* Total completed orders */}
        <div className="bg-white border border-primary-dark/5 p-6 flex items-center justify-between shadow-sm">
          <div className="space-y-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary-dark/50 block">Fulfilled Orders</span>
            <span className="font-serif text-3xl font-bold text-primary-dark">
              {orders.filter(o => o.status === 'DELIVERED').length} deliveries
            </span>
          </div>
          <div className="h-12 w-12 rounded-full bg-stone-50 flex items-center justify-center text-primary-dark/70 border border-stone-100">
            <ClipboardList className="h-6 w-6" />
          </div>
        </div>

      </div>

      {/* Recent Transactions List */}
      <div className="bg-white border border-primary-dark/5 p-6 shadow-sm space-y-4">
        <h2 className="font-serif text-lg font-bold text-primary-dark border-b border-primary-dark/10 pb-3">
          Recent Platform Transactions
        </h2>

        {orders.length === 0 ? (
          <p className="text-xs text-primary-dark/50 italic py-6 text-center">No transactions registered in database yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-primary-dark/10 text-primary-dark/50 uppercase tracking-wider font-semibold">
                  <th className="py-3 px-2">Order ID</th>
                  <th className="py-3 px-2">Customer</th>
                  <th className="py-3 px-2">Items Count</th>
                  <th className="py-3 px-2">Total Amount</th>
                  <th className="py-3 px-2">Status</th>
                  <th className="py-3 px-2">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-primary-dark/5 text-primary-dark/85">
                {orders.slice(0, 5).map((order) => (
                  <tr key={order.id} className="hover:bg-supporting-bg/25">
                    <td className="py-3 px-2 font-mono font-bold text-deep-green">#{order.id.slice(0, 8).toUpperCase()}</td>
                    <td className="py-3 px-2">{order.user?.name || 'Guest User'} ({order.user?.email})</td>
                    <td className="py-3 px-2 font-medium">{order.orderItems.length} items</td>
                    <td className="py-3 px-2 font-serif font-bold text-primary-dark">${order.totalAmount.toFixed(2)}</td>
                    <td className="py-3 px-2"><StatusBadge status={order.status} /></td>
                    <td className="py-3 px-2">{new Date(order.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}

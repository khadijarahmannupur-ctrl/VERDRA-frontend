'use client';

import React, { useState, useEffect } from 'react';
import { api, Order, ApiResponse, OrderStatus } from '@/lib/api';
import { LoadingState } from '@/components/States';
import StatusBadge from '@/components/StatusBadge';
import { ClipboardList, Search, Eye, AlertCircle, FileText } from 'lucide-react';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Selected Order for detail preview modal
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const res = await api.get<ApiResponse<Order[]>>('/orders');
      if (res.success) {
        setOrders(res.data);
      }
    } catch (err) {
      console.error('Failed to load orders:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    setIsUpdatingStatus(true);
    try {
      const res = await api.put<ApiResponse<Order>>(`/orders/${orderId}/status`, {
        status: newStatus,
      });

      if (res.success) {
        // Update local list
        setOrders(orders.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)));
        
        // If updating the active modal order, update its status too
        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder({ ...selectedOrder, status: newStatus });
        }
        alert('Order status updated successfully!');
      } else {
        throw new Error(res.message);
      }
    } catch (err: any) {
      alert(err.message || 'Failed to update order status.');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Filter orders by ID or customer details
  const filteredOrders = orders.filter((o) => {
    const term = searchQuery.toLowerCase();
    const matchesId = o.id.toLowerCase().includes(term);
    const matchesCustomer = o.user?.name.toLowerCase().includes(term) || 
                            o.user?.email.toLowerCase().includes(term);
    return matchesId || matchesCustomer;
  });

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="border-b border-primary-dark/10 pb-4">
        <h1 className="font-serif text-3xl font-bold tracking-tight text-primary-dark flex items-center space-x-3">
          <ClipboardList className="h-8 w-8 text-deep-green" />
          <span>Manage Orders</span>
        </h1>
        <p className="text-xs text-primary-dark/60 mt-1">Monitor sales, update delivery states, and view details.</p>
      </div>

      {/* Filter search bar */}
      <div className="bg-white p-4 border border-primary-dark/5">
        <div className="relative">
          <input
            type="text"
            placeholder="Search orders by customer name, email, or order ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-supporting-bg border border-primary-dark/15 pl-10 pr-4 py-2 text-sm focus:border-deep-green focus:outline-none"
          />
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-primary-dark/40" />
        </div>
      </div>

      {/* Orders Table */}
      {isLoading ? (
        <LoadingState message="Fetching store orders database..." />
      ) : filteredOrders.length === 0 ? (
        <div className="text-center py-12 bg-white border border-primary-dark/5">
          <p className="text-sm text-primary-dark/65 italic">No orders found matching filters.</p>
        </div>
      ) : (
        <div className="bg-white border border-primary-dark/5 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-primary-dark/10 bg-[#FAF9F5] text-primary-dark/50 uppercase tracking-wider font-semibold">
                  <th className="py-3.5 px-4">Order ID</th>
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Total Amount</th>
                  <th className="py-3.5 px-4">Order Status</th>
                  <th className="py-3.5 px-4">Update Status</th>
                  <th className="py-3.5 px-4">Order Date</th>
                  <th className="py-3.5 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-primary-dark/5 text-primary-dark/85">
                {filteredOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-supporting-bg/15">
                    <td className="py-3.5 px-4 font-mono font-bold text-deep-green">
                      #{o.id.slice(0, 8).toUpperCase()}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="block font-semibold text-primary-dark">{o.user?.name || 'Guest User'}</span>
                      <span className="text-[10px] text-primary-dark/60">{o.user?.email}</span>
                    </td>
                    <td className="py-3.5 px-4 font-serif font-bold text-primary-dark">${o.totalAmount.toFixed(2)}</td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={o.status}
                        onChange={(e) => handleStatusChange(o.id, e.target.value as OrderStatus)}
                        disabled={isUpdatingStatus}
                        className="bg-supporting-bg border border-primary-dark/15 px-2 py-1 text-[11px] font-medium text-primary-dark focus:outline-none cursor-pointer"
                      >
                        <option value="PENDING">Pending</option>
                        <option value="CONFIRMED">Confirmed</option>
                        <option value="SHIPPED">Shipped</option>
                        <option value="DELIVERED">Delivered</option>
                        <option value="CANCELLED">Cancelled</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4 text-primary-dark/70">
                      {new Date(o.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => setSelectedOrder(o)}
                        className="p-1 text-primary-dark hover:text-deep-green hover:bg-deep-green/5 transition-colors cursor-pointer"
                        title="View Details"
                      >
                        <Eye className="h-4.5 w-4.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* View Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-primary-dark/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg bg-white border border-primary-dark/10 p-6 space-y-6 max-h-[90vh] overflow-y-auto shadow-2xl">
            
            <div className="flex justify-between items-center border-b border-primary-dark/10 pb-3">
              <h2 className="font-serif text-lg font-bold text-primary-dark">
                Order details: #{selectedOrder.id.slice(0, 8).toUpperCase()}
              </h2>
              <button 
                onClick={() => setSelectedOrder(null)}
                className="p-1 text-primary-dark/40 hover:text-primary-dark cursor-pointer text-sm font-bold"
              >
                Close
              </button>
            </div>

            <div className="space-y-6">
              
              {/* Customer Details */}
              <div className="space-y-1 bg-supporting-bg/50 p-4 border border-primary-dark/5 text-xs">
                <span className="block font-semibold text-primary-dark">Customer Details</span>
                <div>Name: {selectedOrder.user?.name}</div>
                <div>Email: {selectedOrder.user?.email}</div>
                <div>Created: {new Date(selectedOrder.createdAt).toLocaleString()}</div>
              </div>

              {/* Shipping Address */}
              <div className="space-y-1 text-xs">
                <span className="block font-semibold text-primary-dark">Shipping Address details</span>
                <p className="p-3 bg-white border border-primary-dark/5 italic leading-relaxed text-primary-dark/80">
                  {selectedOrder.shippingAddress}
                </p>
              </div>

              {/* Items List */}
              <div className="space-y-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-primary-dark/50 flex items-center space-x-1">
                  <FileText className="h-4 w-4" />
                  <span>Ordered Items</span>
                </span>
                
                <div className="space-y-2.5 max-h-[200px] overflow-y-auto">
                  {selectedOrder.orderItems.map((item) => (
                    <div 
                      key={item.id}
                      className="flex items-center justify-between border border-primary-dark/5 p-3 text-xs bg-white"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="h-10 w-10 overflow-hidden bg-supporting-bg flex-shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.product?.image || 'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=100&auto=format&fit=crop&q=80'}
                            alt={item.product?.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div>
                          <span className="block font-bold text-primary-dark max-w-[200px] truncate">{item.product?.name}</span>
                          <span className="text-[10px] text-primary-dark/65">${item.price.toFixed(2)} x {item.quantity}</span>
                        </div>
                      </div>
                      <span className="font-serif font-bold text-primary-dark pr-2">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Summary Stats */}
              <div className="flex justify-between items-center border-t border-primary-dark/10 pt-4 text-sm font-bold text-primary-dark">
                <span>Total Amount Paid (COD)</span>
                <span className="font-serif text-lg text-deep-green">${selectedOrder.totalAmount.toFixed(2)}</span>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}

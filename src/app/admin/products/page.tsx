'use client';

import React, { useState, useEffect } from 'react';
import { api, Product, Category, ApiResponse, ProductStatus } from '@/lib/api';
import { LoadingState } from '@/components/States';
import { Plus, Edit, Trash2, Search, SlidersHorizontal, AlertCircle, CheckCircle, X } from 'lucide-react';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  // Modal / Form state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  // Product Form fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(0);
  const [image, setImage] = useState('');
  const [stock, setStock] = useState(0);
  const [categoryId, setCategoryId] = useState('');
  const [status, setStatus] = useState<ProductStatus>('ACTIVE');

  // Request feedback states
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchAdminData = async () => {
    setIsLoading(true);
    try {
      const prodRes = await api.get<ApiResponse<Product[]>>('/products');
      if (prodRes.success) setProducts(prodRes.data);

      const catRes = await api.get<ApiResponse<Category[]>>('/categories');
      if (catRes.success) {
        setCategories(catRes.data);
        if (catRes.data.length > 0) setCategoryId(catRes.data[0].id);
      }
    } catch (err) {
      console.error('Failed to retrieve catalog data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const openAddForm = () => {
    setEditingProduct(null);
    setName('');
    setDescription('');
    setPrice(0);
    setImage('');
    setStock(0);
    if (categories.length > 0) setCategoryId(categories[0].id);
    setStatus('ACTIVE');
    
    setFormError(null);
    setFormSuccess(null);
    setIsFormOpen(true);
  };

  const openEditForm = (p: Product) => {
    setEditingProduct(p);
    setName(p.name);
    setDescription(p.description);
    setPrice(p.price);
    setImage(p.image);
    setStock(p.stock);
    setCategoryId(p.categoryId);
    setStatus(p.status);
    
    setFormError(null);
    setFormSuccess(null);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);
    setIsSubmitting(true);

    if (!categoryId) {
      setFormError('Please select a category for this product.');
      setIsSubmitting(false);
      return;
    }

    try {
      const payload = {
        name,
        description,
        price: Number(price),
        image,
        stock: Number(stock),
        categoryId,
        status,
      };

      let successMsg = '';
      if (editingProduct) {
        // Update product
        await api.put<ApiResponse<Product>>(`/products/${editingProduct.id}`, payload);
        successMsg = 'Product updated successfully!';
      } else {
        // Create product
        await api.post<ApiResponse<Product>>('/products', payload);
        successMsg = 'Product added successfully!';
      }

      setFormSuccess(successMsg);
      // Re-fetch listing
      const prodRes = await api.get<ApiResponse<Product[]>>('/products');
      if (prodRes.success) setProducts(prodRes.data);
      
      // Close form delay
      setTimeout(() => {
        setIsFormOpen(false);
      }, 1000);

    } catch (err: any) {
      setFormError(err.message || 'Action failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await api.delete<ApiResponse<any>>(`/products/${productId}`);
      setProducts(products.filter((p) => p.id !== productId));
      alert('Product deleted successfully');
    } catch (err: any) {
      alert(err.message || 'Failed to delete product.');
    }
  };

  // Filter products
  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory ? p.categoryId === selectedCategory : true;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-primary-dark/10 pb-4">
        <div>
          <h1 className="font-serif text-3xl font-bold tracking-tight text-primary-dark flex items-center space-x-3">
            <span>Manage Products</span>
          </h1>
          <p className="text-xs text-primary-dark/60 mt-1">Register, configure, and remove items from the store directory.</p>
        </div>
        <button
          onClick={openAddForm}
          className="btn-primary text-xs font-semibold py-2.5 px-4 cursor-pointer flex items-center space-x-1"
        >
          <Plus className="h-4 w-4" />
          <span>Add Product</span>
        </button>
      </div>

      {/* Filters Panel */}
      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between bg-white p-4 border border-primary-dark/5">
        <div className="relative flex-1">
          <input
            type="text"
            placeholder="Search items by keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-supporting-bg border border-primary-dark/15 pl-10 pr-4 py-2 text-sm focus:border-deep-green focus:outline-none"
          />
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-primary-dark/40" />
        </div>
        <div className="flex items-center space-x-2 bg-supporting-bg/50 px-3 py-2 border border-primary-dark/15 text-sm">
          <SlidersHorizontal className="h-4 w-4 text-primary-dark/60" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-transparent text-primary-dark focus:outline-none text-xs font-medium cursor-pointer"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Product List Table */}
      {isLoading ? (
        <LoadingState message="Loading catalog inventory..." />
      ) : filteredProducts.length === 0 ? (
        <div className="text-center py-12 bg-white border border-primary-dark/5">
          <p className="text-sm text-primary-dark/60 italic">No products found matching filters.</p>
        </div>
      ) : (
        <div className="bg-white border border-primary-dark/5 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-primary-dark/10 bg-[#FAF9F5] text-primary-dark/50 uppercase tracking-wider font-semibold">
                  <th className="py-3.5 px-4">Image</th>
                  <th className="py-3.5 px-4">Name</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Price</th>
                  <th className="py-3.5 px-4">Stock</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-primary-dark/5 text-primary-dark/85">
                {filteredProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-supporting-bg/15">
                    <td className="py-3 px-4">
                      <div className="h-10 w-10 overflow-hidden bg-supporting-bg">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={p.image || 'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=100&auto=format&fit=crop&q=80'}
                          alt={p.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    </td>
                    <td className="py-3 px-4 font-semibold text-primary-dark">
                      <span className="block truncate max-w-xs">{p.name}</span>
                    </td>
                    <td className="py-3 px-4 font-medium text-deep-green">
                      {categories.find(c => c.id === p.categoryId)?.name || 'Sustainable'}
                    </td>
                    <td className="py-3 px-4 font-serif font-semibold text-primary-dark">${p.price.toFixed(2)}</td>
                    <td className="py-3 px-4">
                      <span className={`font-bold ${p.stock <= 0 ? 'text-red-600' : p.stock < 5 ? 'text-amber-600' : 'text-primary-dark'}`}>
                        {p.stock} units
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 text-[10px] font-bold border uppercase tracking-wider ${
                        p.status === 'ACTIVE' 
                          ? 'bg-green-50 text-green-700 border-green-200' 
                          : 'bg-gray-100 text-gray-700 border-gray-200'
                      }`}>
                        {p.status.toLowerCase()}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex justify-end space-x-2.5">
                        <button
                          onClick={() => openEditForm(p)}
                          className="p-1.5 text-primary-dark/60 hover:text-deep-green hover:bg-deep-green/5 transition-colors cursor-pointer"
                          title="Edit Product"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p.id)}
                          className="p-1.5 text-primary-dark/40 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                          title="Delete Product"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Form Dialog Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-primary-dark/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg bg-white border border-primary-dark/10 p-6 space-y-6 max-h-[90vh] overflow-y-auto shadow-2xl">
            
            <div className="flex justify-between items-center border-b border-primary-dark/10 pb-3">
              <h2 className="font-serif text-lg font-bold text-primary-dark">
                {editingProduct ? 'Edit Store Product' : 'Add New Product'}
              </h2>
              <button 
                onClick={() => setIsFormOpen(false)}
                className="p-1 text-primary-dark/40 hover:text-primary-dark cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              
              {/* Product Name */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-primary-dark/60">Product Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full bg-supporting-bg border border-primary-dark/15 px-3 py-2 text-sm focus:border-deep-green focus:outline-none"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-primary-dark/60">Description</label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1 w-full bg-supporting-bg border border-primary-dark/15 px-3 py-2 text-sm focus:border-deep-green focus:outline-none"
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Price */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-primary-dark/60">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="mt-1 w-full bg-supporting-bg border border-primary-dark/15 px-3 py-2 text-sm focus:border-deep-green focus:outline-none"
                  />
                </div>

                {/* Stock */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-primary-dark/60">Stock Qty</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={stock}
                    onChange={(e) => setStock(Number(e.target.value))}
                    className="mt-1 w-full bg-supporting-bg border border-primary-dark/15 px-3 py-2 text-sm focus:border-deep-green focus:outline-none"
                  />
                </div>
              </div>

              {/* Image URL */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-primary-dark/60">Image URL</label>
                <input
                  type="url"
                  required
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="mt-1 w-full bg-supporting-bg border border-primary-dark/15 px-3 py-2 text-sm focus:border-deep-green focus:outline-none font-mono text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Category selection */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-primary-dark/60">Category</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    required
                    className="mt-1 w-full bg-supporting-bg border border-primary-dark/15 p-2 text-sm focus:border-deep-green focus:outline-none cursor-pointer"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Status Selection */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-primary-dark/60">Catalog Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ProductStatus)}
                    className="mt-1 w-full bg-supporting-bg border border-primary-dark/15 p-2 text-sm focus:border-deep-green focus:outline-none cursor-pointer"
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive (Archived)</option>
                  </select>
                </div>
              </div>

              {formError && (
                <div className="flex items-center space-x-2 text-red-600 bg-red-50 p-2 text-xs">
                  <AlertCircle className="h-4 w-4" />
                  <span>{formError}</span>
                </div>
              )}

              {formSuccess && (
                <div className="flex items-center space-x-2 text-green-700 bg-green-50 p-2 text-xs">
                  <CheckCircle className="h-4 w-4" />
                  <span>{formSuccess}</span>
                </div>
              )}

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="btn-secondary flex-1 py-2.5 text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary flex-1 py-2.5 text-sm cursor-pointer"
                >
                  {isSubmitting ? 'Saving...' : editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}

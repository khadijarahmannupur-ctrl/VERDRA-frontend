'use client';

import React, { useState, useEffect } from 'react';
import { api, Category, ApiResponse } from '@/lib/api';
import { LoadingState } from '@/components/States';
import { Plus, Edit, Trash2, CheckCircle, AlertCircle, X } from 'lucide-react';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Modal / Form state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  // Request feedback states
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchCategories = async () => {
    setIsLoading(true);
    try {
      const res = await api.get<ApiResponse<Category[]>>('/categories');
      if (res.success) {
        setCategories(res.data);
      }
    } catch (err) {
      console.error('Failed to load categories:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openAddForm = () => {
    setEditingCategory(null);
    setName('');
    setDescription('');
    setFormError(null);
    setFormSuccess(null);
    setIsFormOpen(true);
  };

  const openEditForm = (c: Category) => {
    setEditingCategory(c);
    setName(c.name);
    setDescription(c.description || '');
    setFormError(null);
    setFormSuccess(null);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);
    setIsSubmitting(true);

    try {
      const payload = { name, description };
      let successMsg = '';

      if (editingCategory) {
        // Edit Category
        await api.put<ApiResponse<Category>>(`/categories/${editingCategory.id}`, payload);
        successMsg = 'Category updated successfully!';
      } else {
        // Create Category
        await api.post<ApiResponse<Category>>('/categories', payload);
        successMsg = 'Category created successfully!';
      }

      setFormSuccess(successMsg);
      
      // Re-fetch categories list
      const res = await api.get<ApiResponse<Category[]>>('/categories');
      if (res.success) setCategories(res.data);

      setTimeout(() => {
        setIsFormOpen(false);
      }, 1000);

    } catch (err: any) {
      setFormError(err.message || 'Action failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteCategory = async (categoryId: string) => {
    if (!confirm('Are you sure you want to delete this category? Products in this category will remain, but the category references will be removed.')) return;
    try {
      await api.delete<ApiResponse<any>>(`/categories/${categoryId}`);
      setCategories(categories.filter((c) => c.id !== categoryId));
      alert('Category deleted successfully');
    } catch (err: any) {
      alert(err.message || 'Failed to delete category.');
    }
  };

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-primary-dark/10 pb-4">
        <div>
          <h1 className="font-serif text-3xl font-bold tracking-tight text-primary-dark flex items-center space-x-3">
            <span>Manage Categories</span>
          </h1>
          <p className="text-xs text-primary-dark/60 mt-1">Configure user-facing collections for store catalog grouping.</p>
        </div>
        <button
          onClick={openAddForm}
          className="btn-primary text-xs font-semibold py-2.5 px-4 cursor-pointer flex items-center space-x-1"
        >
          <Plus className="h-4 w-4" />
          <span>Create Category</span>
        </button>
      </div>

      {/* Categories Grid list */}
      {isLoading ? (
        <LoadingState message="Restoring categories..." />
      ) : categories.length === 0 ? (
        <div className="text-center py-12 bg-white border border-primary-dark/5">
          <p className="text-sm text-primary-dark/65 italic">No categories have been registered yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((c) => (
            <div 
              key={c.id} 
              className="bg-white border border-primary-dark/5 p-5 flex flex-col justify-between hover:shadow-md transition-shadow"
            >
              <div className="space-y-2">
                <span className="text-[10px] font-bold text-deep-green uppercase tracking-wider block font-mono">
                  Collection ID: {c.id.slice(0, 8)}
                </span>
                <h3 className="font-serif text-base font-bold text-primary-dark">{c.name}</h3>
                <p className="text-xs text-primary-dark/70 leading-relaxed min-h-[40px]">
                  {c.description || 'No description provided.'}
                </p>
              </div>

              <div className="flex justify-end space-x-3 border-t border-primary-dark/5 pt-4 mt-6">
                <button
                  onClick={() => openEditForm(c)}
                  className="p-1.5 text-primary-dark/60 hover:text-deep-green hover:bg-deep-green/5 transition-colors cursor-pointer flex items-center space-x-1 text-xs"
                >
                  <Edit className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => handleDeleteCategory(c.id)}
                  className="p-1.5 text-primary-dark/40 hover:text-red-600 hover:bg-red-55/5 transition-colors cursor-pointer flex items-center space-x-1 text-xs"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Form Modal Dialog */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-primary-dark/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white border border-primary-dark/10 p-6 space-y-6 shadow-2xl">
            
            <div className="flex justify-between items-center border-b border-primary-dark/10 pb-3">
              <h2 className="font-serif text-lg font-bold text-primary-dark">
                {editingCategory ? 'Edit Collection Category' : 'Create New Category'}
              </h2>
              <button 
                onClick={() => setIsFormOpen(false)}
                className="p-1 text-primary-dark/40 hover:text-primary-dark cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              
              {/* Category Name */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-primary-dark/60">Category Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1.5 w-full bg-supporting-bg border border-primary-dark/15 px-3 py-2 text-sm focus:border-deep-green focus:outline-none"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-primary-dark/60">Description (Optional)</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="mt-1.5 w-full bg-supporting-bg border border-primary-dark/15 px-3 py-2 text-sm focus:border-deep-green focus:outline-none"
                ></textarea>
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
                  {isSubmitting ? 'Saving...' : editingCategory ? 'Save Changes' : 'Create Category'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}

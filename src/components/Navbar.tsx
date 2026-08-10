'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { api, Category, ApiResponse } from '@/lib/api';
import { ShoppingBag, User, LogOut, Menu, X, ChevronDown, Settings } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const pathname = usePathname();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCategoriesDropdownOpen, setIsCategoriesDropdownOpen] = useState(false);

  useEffect(() => {
    // Fetch categories for the navbar dropdown
    api.get<ApiResponse<Category[]>>('/categories')
      .then((res) => {
        if (res.success) {
          setCategories(res.data.filter(c => !c.products || c.products.length >= 0));
        }
      })
      .catch((err) => console.error('Error fetching categories for navbar:', err));
  }, []);

  // Close menus on path change
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsCategoriesDropdownOpen(false);
  }, [pathname]);

  const isActive = (path: string) => pathname === path;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-primary-dark/10 bg-supporting-bg/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Logo */}
        <Link href="/" className="flex items-center space-x-2">
          <span className="font-serif text-2xl font-bold tracking-wider text-primary-dark">VERDRA</span>
          <span className="h-1.5 w-1.5 rounded-full bg-deep-green"></span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-8">
          <Link 
            href="/" 
            className={`text-sm font-medium tracking-wide transition-colors hover:text-deep-green ${isActive('/') ? 'text-deep-green font-semibold' : 'text-primary-dark/80'}`}
          >
            Home
          </Link>
          
          <Link 
            href="/products" 
            className={`text-sm font-medium tracking-wide transition-colors hover:text-deep-green ${isActive('/products') ? 'text-deep-green font-semibold' : 'text-primary-dark/80'}`}
          >
            Shop
          </Link>

          {/* Categories Dropdown */}
          <div className="relative">
            <button 
              onClick={() => setIsCategoriesDropdownOpen(!isCategoriesDropdownOpen)}
              className="flex items-center space-x-1 text-sm font-medium tracking-wide text-primary-dark/80 transition-colors hover:text-deep-green cursor-pointer"
            >
              <span>Categories</span>
              <ChevronDown className="h-4 w-4" />
            </button>
            
            {isCategoriesDropdownOpen && (
              <div className="absolute left-0 mt-3 w-56 rounded-none border border-primary-dark/10 bg-supporting-bg p-2 shadow-xl animate-fade-in">
                {categories.length === 0 ? (
                  <p className="px-4 py-2 text-xs text-primary-dark/60">No categories found</p>
                ) : (
                  categories.slice(0, 8).map((category) => (
                    <Link
                      key={category.id}
                      href={`/categories/${category.id}`}
                      className="block px-4 py-2.5 text-sm text-primary-dark/80 transition-colors hover:bg-soft-cream/30 hover:text-deep-green"
                    >
                      {category.name}
                    </Link>
                  ))
                )}
              </div>
            )}
          </div>

          <Link 
            href="/#about" 
            className="text-sm font-medium tracking-wide text-primary-dark/80 transition-colors hover:text-deep-green"
          >
            About
          </Link>
        </nav>

        {/* Right side actions */}
        <div className="hidden md:flex items-center space-x-6">
          {/* Cart Icon */}
          <Link href="/cart" className="relative p-2 text-primary-dark/80 hover:text-deep-green transition-colors">
            <ShoppingBag className="h-5.5 w-5.5" />
            {cartCount > 0 && (
              <span className="absolute top-0 right-0 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-accent-orange text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          {/* User Section */}
          {user ? (
            <div className="flex items-center space-x-4">
              <Link 
                href={user.role === 'ADMIN' ? '/admin' : '/dashboard'} 
                className="flex items-center space-x-2 text-sm font-medium hover:text-deep-green text-primary-dark transition-colors"
              >
                {user.role === 'ADMIN' && <Settings className="h-4 w-4 text-accent-orange animate-spin-slow" />}
                <span>{user.name}</span>
              </Link>
              <button 
                onClick={logout}
                className="p-2 text-primary-dark/60 hover:text-red-600 transition-colors cursor-pointer"
                title="Logout"
              >
                <LogOut className="h-4.5 w-4.5" />
              </button>
            </div>
          ) : (
            <Link 
              href="/login" 
              className="btn-secondary text-sm !py-2 !px-4 hover:bg-primary-dark hover:text-white"
            >
              Login
            </Link>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="flex items-center space-x-4 md:hidden">
          <Link href="/cart" className="relative p-2 text-primary-dark/80">
            <ShoppingBag className="h-6 w-6" />
            {cartCount > 0 && (
              <span className="absolute top-1 right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-accent-orange text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-primary-dark"
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="border-t border-primary-dark/10 bg-supporting-bg px-4 py-4 md:hidden">
          <nav className="flex flex-col space-y-4">
            <Link 
              href="/" 
              className={`text-base font-medium ${isActive('/') ? 'text-deep-green font-semibold' : 'text-primary-dark/80'}`}
            >
              Home
            </Link>
            <Link 
              href="/products" 
              className={`text-base font-medium ${isActive('/products') ? 'text-deep-green font-semibold' : 'text-primary-dark/80'}`}
            >
              Shop
            </Link>
            
            {/* Categories in mobile menu */}
            <div className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-primary-dark/40">Categories</span>
              <div className="grid grid-cols-2 gap-2 pl-2">
                {categories.slice(0, 6).map((category) => (
                  <Link
                    key={category.id}
                    href={`/categories/${category.id}`}
                    className="text-sm text-primary-dark/70 hover:text-deep-green"
                  >
                    {category.name}
                  </Link>
                ))}
              </div>
            </div>

            <Link href="/#about" className="text-base font-medium text-primary-dark/80">
              About
            </Link>

            <hr className="border-primary-dark/10" />

            {user ? (
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <User className="h-5 w-5 text-deep-green" />
                  <span className="font-semibold text-primary-dark">{user.name}</span>
                  <span className="rounded bg-soft-cream/50 px-2 py-0.5 text-xs text-deep-green font-medium">
                    {user.role}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Link 
                    href={user.role === 'ADMIN' ? '/admin' : '/dashboard'} 
                    className="btn-secondary !py-2 text-center text-sm"
                  >
                    Dashboard
                  </Link>
                  <button 
                    onClick={logout} 
                    className="btn-primary !py-2 !bg-red-700 hover:!bg-red-800 text-center text-sm cursor-pointer"
                  >
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <Link href="/login" className="btn-primary w-full text-center text-sm">
                Login / Register
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

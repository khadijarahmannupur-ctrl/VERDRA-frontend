'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { LayoutDashboard, ShoppingBag, FolderTree, ClipboardList, Users, MessageSquare, LogOut, ArrowLeft } from 'lucide-react';
import { LoadingState } from '@/components/States';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.push('/login?redirect=/admin');
      } else if (user.role !== 'ADMIN') {
        router.push('/dashboard');
      }
    }
  }, [user, isLoading, router]);

  if (isLoading || !user || user.role !== 'ADMIN') {
    return <LoadingState message="Verifying administrator credentials..." />;
  }

  return (
    <div className="min-h-screen bg-supporting-bg flex flex-col md:flex-row">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-primary-dark text-supporting-bg flex-shrink-0 border-r border-primary-dark/20 flex flex-col justify-between p-6 gap-8">
        <div className="space-y-8">
          <div>
            <Link href="/" className="flex items-center space-x-2">
              <span className="font-serif text-xl font-bold tracking-wider text-soft-cream">VERDRA ADMIN</span>
            </Link>
            <span className="text-[10px] text-soft-cream/60 font-semibold uppercase tracking-wider block mt-1">Control Panel</span>
          </div>

          <nav className="flex flex-col space-y-2">
            <Link 
              href="/admin" 
              className="flex items-center space-x-3 p-2.5 text-sm font-medium hover:bg-white/10 transition-colors"
            >
              <LayoutDashboard className="h-4.5 w-4.5 text-soft-cream" />
              <span>Overview</span>
            </Link>
            
            <Link 
              href="/admin/products" 
              className="flex items-center space-x-3 p-2.5 text-sm font-medium hover:bg-white/10 transition-colors"
            >
              <ShoppingBag className="h-4.5 w-4.5 text-soft-cream" />
              <span>Products</span>
            </Link>

            <Link 
              href="/admin/categories" 
              className="flex items-center space-x-3 p-2.5 text-sm font-medium hover:bg-white/10 transition-colors"
            >
              <FolderTree className="h-4.5 w-4.5 text-soft-cream" />
              <span>Categories</span>
            </Link>

            <Link 
              href="/admin/orders" 
              className="flex items-center space-x-3 p-2.5 text-sm font-medium hover:bg-white/10 transition-colors"
            >
              <ClipboardList className="h-4.5 w-4.5 text-soft-cream" />
              <span>Orders</span>
            </Link>

            <Link 
              href="/admin/users" 
              className="flex items-center space-x-3 p-2.5 text-sm font-medium hover:bg-white/10 transition-colors"
            >
              <Users className="h-4.5 w-4.5 text-soft-cream" />
              <span>Users</span>
            </Link>

            <Link 
              href="/admin/reviews" 
              className="flex items-center space-x-3 p-2.5 text-sm font-medium hover:bg-white/10 transition-colors"
            >
              <MessageSquare className="h-4.5 w-4.5 text-soft-cream" />
              <span>Reviews</span>
            </Link>
          </nav>
        </div>

        <div className="space-y-4 pt-6 border-t border-white/10">
          <div className="text-xs text-white/50">Logged in as {user.name}</div>
          <div className="flex gap-2">
            <Link 
              href="/"
              className="flex-1 p-2 text-center text-xs font-semibold border border-white/20 hover:bg-white/5 text-soft-cream transition-colors flex items-center justify-center space-x-1"
            >
              <ArrowLeft className="h-3 w-3" />
              <span>View Site</span>
            </Link>
            <button
              onClick={logout}
              className="flex-1 p-2 text-center text-xs font-semibold bg-red-800/80 hover:bg-red-800 text-white transition-colors cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Admin Content */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}

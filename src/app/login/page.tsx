'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { AlertCircle, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await login(email, password);
      // Determine redirection based on role
      const storedUser = localStorage.getItem('verdra_user');
      if (storedUser) {
        const u = JSON.parse(storedUser);
        if (u.role === 'ADMIN') {
          router.push('/admin');
        } else {
          router.push('/dashboard');
        }
      } else {
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-[70vh] flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md space-y-4 text-center">
        <h1 className="font-serif text-3xl font-bold tracking-tight text-primary-dark">
          Welcome back to Verdra
        </h1>
        <p className="text-sm text-primary-dark/65">
          Sign in to access your dashboard, orders, and reviews.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white border border-primary-dark/5 px-6 py-8 shadow-sm sm:px-10">
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-primary-dark/60">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full bg-supporting-bg border border-primary-dark/15 px-3 py-2 text-sm focus:border-deep-green focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-semibold uppercase tracking-wider text-primary-dark/60">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full bg-supporting-bg border border-primary-dark/15 px-3 py-2 text-sm focus:border-deep-green focus:outline-none"
              />
            </div>

            {error && (
              <div className="flex items-center space-x-2 text-red-600 bg-red-50 p-2.5 text-xs">
                <AlertCircle className="h-4 w-4" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full py-3 text-sm cursor-pointer justify-center"
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 border-t border-primary-dark/10 pt-6 text-center">
            <span className="text-xs text-primary-dark/60">Don&apos;t have an account? </span>
            <Link 
              href="/register" 
              className="text-xs font-semibold text-deep-green hover:underline inline-flex items-center space-x-1"
            >
              <span>Register here</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}

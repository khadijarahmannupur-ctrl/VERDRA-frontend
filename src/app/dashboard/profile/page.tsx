'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { api, ApiResponse, User } from '@/lib/api';
import { AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function UserProfilePage() {
  const { user, updateUser, isLoading: authLoading } = useAuth();
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login?redirect=/dashboard/profile');
    }
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [user, authLoading, router]);

  if (authLoading || !user) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <p className="text-sm text-primary-dark/60 animate-pulse font-medium">Loading profile...</p>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setIsLoading(true);

    try {
      const response = await api.put<ApiResponse<User>>(`/users/${user.id}`, {
        name,
        email,
      });

      if (response.success) {
        updateUser(response.data);
        setSuccess('Profile updated successfully!');
      } else {
        throw new Error(response.message || 'Failed to update profile.');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred while updating profile.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      {/* Back link */}
      <div className="flex flex-col space-y-2 border-b border-primary-dark/10 pb-6">
        <Link href="/dashboard" className="inline-flex items-center text-xs font-semibold text-deep-green hover:underline mb-1">
          <ArrowLeft className="h-3.5 w-3.5 mr-1" />
          <span>Back to Dashboard</span>
        </Link>
        <h1 className="font-serif text-3xl font-bold tracking-tight text-primary-dark">
          Profile Settings
        </h1>
      </div>

      <div className="bg-white border border-primary-dark/5 p-6 shadow-sm">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-xs font-semibold uppercase tracking-wider text-primary-dark/60">
              Full Name
            </label>
            <input
              id="name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full bg-supporting-bg border border-primary-dark/15 px-3 py-2 text-sm focus:border-deep-green focus:outline-none"
            />
          </div>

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

          {error && (
            <div className="flex items-center space-x-2 text-red-600 bg-red-50 p-2.5 text-xs">
              <AlertCircle className="h-4 w-4" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="flex items-center space-x-2 text-green-700 bg-green-50 p-2.5 text-xs">
              <CheckCircle className="h-4 w-4" />
              <span>{success}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="btn-primary w-full py-3 justify-center text-sm cursor-pointer"
          >
            {isLoading ? 'Saving Changes...' : 'Save Settings'}
          </button>
        </form>
      </div>
    </div>
  );
}

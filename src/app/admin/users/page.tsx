'use client';

import React, { useState, useEffect } from 'react';
import { api, User, ApiResponse } from '@/lib/api';
import { LoadingState } from '@/components/States';
import { Users, Trash2, Calendar, ShieldCheck, Mail } from 'lucide-react';

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const res = await api.get<ApiResponse<User[]>>('/users');
      if (res.success) {
        setUsers(res.data);
      }
    } catch (err) {
      console.error('Failed to load registered users:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user? This will soft-delete their account details.')) return;
    try {
      await api.delete<ApiResponse<any>>(`/users/${userId}`);
      setUsers(users.filter((u) => u.id !== userId));
      alert('User deleted successfully.');
    } catch (err: any) {
      alert(err.message || 'Failed to delete user.');
    }
  };

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="border-b border-primary-dark/10 pb-4">
        <h1 className="font-serif text-3xl font-bold tracking-tight text-primary-dark flex items-center space-x-3">
          <Users className="h-8 w-8 text-deep-green" />
          <span>Registered Customers</span>
        </h1>
        <p className="text-xs text-primary-dark/60 mt-1">Review accounts, assign privileges, and manage roles.</p>
      </div>

      {/* Users grid list */}
      {isLoading ? (
        <LoadingState message="Fetching user details..." />
      ) : users.length === 0 ? (
        <div className="text-center py-12 bg-white border border-primary-dark/5">
          <p className="text-sm text-primary-dark/65 italic">No registered users in database.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {users.map((u) => (
            <div 
              key={u.id}
              className="bg-white border border-primary-dark/5 p-5 flex flex-col justify-between hover:shadow-md transition-shadow gap-6"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className={`px-2 py-0.5 text-[9px] font-bold border uppercase tracking-wider ${
                    u.role === 'ADMIN' 
                      ? 'bg-amber-50 text-amber-700 border-amber-200' 
                      : 'bg-green-50 text-green-700 border-green-200'
                  }`}>
                    {u.role.toLowerCase()}
                  </span>
                  
                  <span className="text-[10px] text-primary-dark/40 font-semibold font-mono">
                    ID: {u.id.slice(0, 8)}
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="font-serif text-base font-bold text-primary-dark">{u.name}</h3>
                  <div className="flex items-center space-x-1.5 text-xs text-primary-dark/70">
                    <Mail className="h-3.5 w-3.5 text-primary-dark/40" />
                    <span>{u.email}</span>
                  </div>
                </div>

                <div className="flex items-center space-x-1.5 text-[10px] text-primary-dark/55">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>Joined: {new Date(u.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Actions block */}
              <div className="border-t border-primary-dark/5 pt-4 flex justify-between items-center text-xs">
                <span className="flex items-center space-x-1 text-deep-green font-medium">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Active Member</span>
                </span>

                {u.role !== 'ADMIN' && (
                  <button
                    onClick={() => handleDeleteUser(u.id)}
                    className="p-1 text-primary-dark/40 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer flex items-center space-x-1"
                    title="Delete User"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}

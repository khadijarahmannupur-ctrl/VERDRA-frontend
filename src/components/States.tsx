'use client';

import React from 'react';
import { Loader2, AlertCircle, Inbox } from 'lucide-react';

interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message = 'Loading conscious goods...' }: LoadingStateProps) {
  return (
    <div className="flex min-h-[300px] w-full flex-col items-center justify-center p-8 text-center">
      <Loader2 className="h-8 w-8 animate-spin text-deep-green" />
      <p className="mt-4 text-sm font-medium text-primary-dark/70 tracking-wide">{message}</p>
    </div>
  );
}

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Something went wrong',
  message = 'We could not fetch the requested sustainable products. Please try again.',
  onRetry,
}: ErrorStateProps) {
  return (
    <div className="flex min-h-[300px] w-full flex-col items-center justify-center p-8 text-center border border-red-100 bg-red-50/20">
      <AlertCircle className="h-8 w-8 text-red-600" />
      <h3 className="mt-4 font-serif text-lg font-semibold text-primary-dark">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-primary-dark/60">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-6 btn-primary text-xs !py-2 !px-4"
        >
          Try Again
        </button>
      )}
    </div>
  );
}

interface EmptyStateProps {
  title?: string;
  message?: string;
  actionText?: string;
  onAction?: () => void;
}

export function EmptyState({
  title = 'No items found',
  message = 'We couldn\'t find any sustainable items matching your criteria.',
  actionText,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex min-h-[300px] w-full flex-col items-center justify-center p-8 text-center border border-dashed border-primary-dark/15 bg-white">
      <Inbox className="h-8 w-8 text-primary-dark/30" />
      <h3 className="mt-4 font-serif text-lg font-semibold text-primary-dark">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-primary-dark/65">{message}</p>
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="mt-6 btn-primary text-xs !py-2 !px-4"
        >
          {actionText}
        </button>
      )}
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import Link from 'next/link';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
    }
  };

  return (
    <footer className="border-t border-primary-dark/10 bg-primary-dark text-supporting-bg">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-4 lg:gap-8">
          
          {/* Logo & Description */}
          <div className="md:col-span-1">
            <Link href="/" className="inline-block">
              <span className="font-serif text-3xl font-bold tracking-wider text-soft-cream">VERDRA</span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-supporting-bg/70 max-w-xs">
              A curated marketplace for sustainable living. We believe in beauty, functionality, and ethical craftsmanship for a greener home.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-serif text-lg font-semibold tracking-wide text-soft-cream">Explore</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-supporting-bg/85">
              <li>
                <Link href="/products" className="hover:text-soft-cream transition-colors">All Products</Link>
              </li>
              <li>
                <Link href="/products?categoryId=furniture" className="hover:text-soft-cream transition-colors">Sustainable Furniture</Link>
              </li>
              <li>
                <Link href="/products?categoryId=kitchen" className="hover:text-soft-cream transition-colors">Eco Kitchen</Link>
              </li>
              <li>
                <Link href="/#about" className="hover:text-soft-cream transition-colors">Our Story</Link>
              </li>
            </ul>
          </div>

          {/* Support Links */}
          <div>
            <h3 className="font-serif text-lg font-semibold tracking-wide text-soft-cream">Customer Support</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-supporting-bg/85">
              <li>
                <span className="block">Email: hello@verdra.com</span>
              </li>
              <li>
                <span className="block">Phone: +1 (555) 234-5678</span>
              </li>
              <li>
                <span className="block">Address: 456 Green Earth Way, CA</span>
              </li>
            </ul>
          </div>

          {/* Newsletter Form */}
          <div>
            <h3 className="font-serif text-lg font-semibold tracking-wide text-soft-cream">Conscious Updates</h3>
            <p className="mt-4 text-xs leading-relaxed text-supporting-bg/70">
              Subscribe to receive updates on new artisans, collections, and eco-tips.
            </p>
            {subscribed ? (
              <p className="mt-4 text-sm text-soft-cream font-medium">Thank you for subscribing!</p>
            ) : (
              <form onSubmit={handleSubscribe} className="mt-4 flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  required
                  className="w-full bg-white/10 px-4 py-2.5 text-sm text-white placeholder-white/50 border border-white/10 focus:border-soft-cream focus:outline-none"
                />
                <button
                  type="submit"
                  className="bg-soft-cream text-primary-dark font-medium px-4 py-2.5 text-sm hover:bg-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>

        </div>

        {/* Footer bottom */}
        <div className="mt-16 border-t border-white/10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-supporting-bg/50">
          <p>&copy; {new Date().getFullYear()} Verdra Marketplace. All rights reserved.</p>
          <div className="flex space-x-6">
            <span className="hover:text-soft-cream transition-colors">Privacy Policy</span>
            <span className="hover:text-soft-cream transition-colors">Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

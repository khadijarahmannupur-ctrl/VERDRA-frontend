'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { api, Product, Category, ApiResponse } from '@/lib/api';
import ProductCard from '@/components/ProductCard';
import { LoadingState } from '@/components/States';
import { Leaf, ShieldCheck, ShoppingBag, Truck, Star } from 'lucide-react';

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch active products
        const prodRes = await api.get<ApiResponse<Product[]>>('/products?status=ACTIVE');
        if (prodRes.success) {
          setProducts(prodRes.data.slice(0, 8));
        }

        // Fetch categories
        const catRes = await api.get<ApiResponse<Category[]>>('/categories');
        if (catRes.success) {
          setCategories(catRes.data.slice(0, 6));
        }
      } catch (err) {
        console.error('Error fetching home page data:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  // Statically defined categories for fallback / styling
  const fallbackCategories = [
    { name: 'Sustainable Furniture', desc: 'Crafted from reclaimed timber & organic fibers.', img: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500&auto=format&fit=crop&q=80' },
    { name: 'Eco Kitchen', desc: 'Zero-waste tools, storage, and natural tableware.', img: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=500&auto=format&fit=crop&q=80' },
    { name: 'Home Decor', desc: 'Handwoven textiles and clay accents.', img: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=500&auto=format&fit=crop&q=80' },
    { name: 'Organic Living', desc: 'Bedding and towels made from GOTS cotton.', img: 'https://images.unsplash.com/photo-1616627561950-9f746e330187?w=500&auto=format&fit=crop&q=80' },
    { name: 'Reusable Essentials', desc: 'Eliminate single-use plastics daily.', img: 'https://images.unsplash.com/photo-1605647540924-852290f6b0d5?w=500&auto=format&fit=crop&q=80' },
    { name: 'Green Office', desc: 'Recycled stationery and cork desk items.', img: 'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?w=500&auto=format&fit=crop&q=80' },
  ];

  return (
    <div className="flex flex-col space-y-20 pb-20">
      
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-[#ECE8DF] py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center space-x-2 border border-deep-green/10 bg-deep-green/5 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-deep-green">
              <span>Conscious Living</span>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-primary-dark leading-[1.1]">
              Better Choices <br />
              <span className="italic text-deep-green font-normal">for a</span> Greener Home.
            </h1>
            <p className="text-base sm:text-lg text-primary-dark/80 max-w-lg leading-relaxed">
              Explore our thoughtfully curated collection of ethically crafted home goods, made with zero compromise on design or durability.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link href="/products" className="btn-primary">
                Shop Sustainable Products
              </Link>
              <Link href="/products" className="btn-secondary">
                Explore Categories
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6 relative aspect-[4/3] sm:aspect-[16/10] lg:aspect-square overflow-hidden shadow-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1000&auto=format&fit=crop&q=80"
              alt="Sustainable Interior Design"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* 2. Sustainability Stats */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4 border-y border-primary-dark/10 py-12 text-center">
          <div>
            <span className="block font-serif text-3xl sm:text-4xl font-bold text-deep-green">10,000+</span>
            <span className="mt-2 block text-xs font-semibold uppercase tracking-wider text-primary-dark/60">Eco-friendly Products</span>
          </div>
          <div>
            <span className="block font-serif text-3xl sm:text-4xl font-bold text-deep-green">50+</span>
            <span className="mt-2 block text-xs font-semibold uppercase tracking-wider text-primary-dark/60">Sustainable Brands</span>
          </div>
          <div>
            <span className="block font-serif text-3xl sm:text-4xl font-bold text-deep-green">15k+</span>
            <span className="mt-2 block text-xs font-semibold uppercase tracking-wider text-primary-dark/60">Happy Customers</span>
          </div>
          <div>
            <span className="block font-serif text-3xl sm:text-4xl font-bold text-deep-green">100k+</span>
            <span className="mt-2 block text-xs font-semibold uppercase tracking-wider text-primary-dark/60">Plastic Tons Saved</span>
          </div>
        </div>
      </section>

      {/* 3. Categories Section */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-4">
          <h2 className="font-serif text-3xl font-bold text-primary-dark tracking-tight sm:text-4xl">Shop by Collection</h2>
          <p className="text-primary-dark/70 max-w-md mx-auto text-sm">
            Ethically sourced items categorized to suit every green lifestyle habit.
          </p>
        </div>
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.length > 0 ? (
            categories.map((cat, idx) => (
              <Link 
                key={cat.id} 
                href={`/categories/${cat.id}`}
                className="group flex flex-col border border-primary-dark/5 bg-white overflow-hidden hover:shadow-lg transition-all duration-300"
              >
                <div className="aspect-[16/10] overflow-hidden bg-supporting-bg">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={fallbackCategories[idx % 6].img}
                    alt={cat.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-5 space-y-2">
                  <h3 className="font-serif text-lg font-bold group-hover:text-deep-green transition-colors">{cat.name}</h3>
                  <p className="text-xs text-primary-dark/70 leading-relaxed">{cat.description || fallbackCategories[idx % 6].desc}</p>
                </div>
              </Link>
            ))
          ) : (
            fallbackCategories.map((cat, idx) => (
              <div 
                key={idx} 
                className="flex flex-col border border-primary-dark/5 bg-white overflow-hidden"
              >
                <div className="aspect-[16/10] overflow-hidden bg-supporting-bg">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={cat.img}
                    alt={cat.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-5 space-y-2">
                  <h3 className="font-serif text-lg font-bold">{cat.name}</h3>
                  <p className="text-xs text-primary-dark/70 leading-relaxed">{cat.desc}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* 4. Featured Products */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-primary-dark/10 pb-6">
          <div className="space-y-2">
            <h2 className="font-serif text-3xl font-bold text-primary-dark tracking-tight">Featured Arrivals</h2>
            <p className="text-sm text-primary-dark/70">Handpicked conscious selections for your spaces.</p>
          </div>
          <Link href="/products" className="text-sm font-semibold text-deep-green hover:underline">
            View All Products &rarr;
          </Link>
        </div>
        
        {isLoading ? (
          <div className="mt-12">
            <LoadingState message="Fetching sustainable products..." />
          </div>
        ) : products.length === 0 ? (
          <div className="mt-12 text-center p-8 bg-white border border-primary-dark/5">
            <p className="text-sm text-primary-dark/60">No products found. Run seed or use Admin dashboard to create products.</p>
          </div>
        ) : (
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 5. Why EcoNest / Verdra */}
      <section id="about" className="bg-[#FAF9F5] py-20 border-y border-primary-dark/5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 max-w-xl mx-auto">
            <h2 className="font-serif text-3xl font-bold text-primary-dark">Why Conscious Shoppers Choose Verdra</h2>
            <p className="text-sm text-primary-dark/75">
              We stand at the intersection of aesthetic sustainability and ethical, low-impact craftsmanship.
            </p>
          </div>
          <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-4 p-4 border border-primary-dark/5 bg-white">
              <div className="inline-flex h-12 w-12 items-center justify-center bg-deep-green/10 text-deep-green">
                <Leaf className="h-6 w-6" />
              </div>
              <h3 className="font-serif text-lg font-bold">Sustainable Materials</h3>
              <p className="text-xs text-primary-dark/70 leading-relaxed">
                Everything is made from bio-degradable, certified organic, or fully recycled natural resources.
              </p>
            </div>
            <div className="space-y-4 p-4 border border-primary-dark/5 bg-white">
              <div className="inline-flex h-12 w-12 items-center justify-center bg-deep-green/10 text-deep-green">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="font-serif text-lg font-bold">Ethical Brands</h3>
              <p className="text-xs text-primary-dark/70 leading-relaxed">
                We trace every supply chain back to local artisans, guaranteeing fair wages and safe practices.
              </p>
            </div>
            <div className="space-y-4 p-4 border border-primary-dark/5 bg-white">
              <div className="inline-flex h-12 w-12 items-center justify-center bg-deep-green/10 text-deep-green">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <h3 className="font-serif text-lg font-bold">Conscious Design</h3>
              <p className="text-xs text-primary-dark/70 leading-relaxed">
                Minimalism, usability, and classic aesthetics ensure your items stand the test of seasonal changes.
              </p>
            </div>
            <div className="space-y-4 p-4 border border-primary-dark/5 bg-white">
              <div className="inline-flex h-12 w-12 items-center justify-center bg-deep-green/10 text-deep-green">
                <Truck className="h-6 w-6" />
              </div>
              <h3 className="font-serif text-lg font-bold">Carbon-Neutral Shipping</h3>
              <p className="text-xs text-primary-dark/70 leading-relaxed">
                Orders are packed in zero-plastic compostable wrappers and shipped using offset logistics.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Sustainability Story */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 relative aspect-[16/10] sm:aspect-[4/3] lg:aspect-square overflow-hidden bg-supporting-bg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1545241047-6083a3684587?w=1000&auto=format&fit=crop&q=80"
              alt="Craftsmanship Story"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 space-y-6">
            <span className="text-xs font-semibold uppercase tracking-wider text-deep-green">Our Philosophy</span>
            <h2 className="font-serif text-3xl font-bold tracking-tight text-primary-dark sm:text-4xl">
              We design spaces that connect us back to nature.
            </h2>
            <p className="text-sm text-primary-dark/75 leading-relaxed">
              Verdra started with a simple belief: the products we interact with daily should not come at the expense of our planet. That is why we work closely with local family-owned studios and traditional craftsmen to bring you objects made with patience, care, and integrity.
            </p>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 text-sm text-primary-dark font-medium">
                <span className="h-1.5 w-1.5 rounded-full bg-deep-green"></span>
                <span>Handcrafted in small batches</span>
              </div>
              <div className="flex items-center space-x-3 text-sm text-primary-dark font-medium">
                <span className="h-1.5 w-1.5 rounded-full bg-deep-green"></span>
                <span>Sourced from certified organic co-ops</span>
              </div>
              <div className="flex items-center space-x-3 text-sm text-primary-dark font-medium">
                <span className="h-1.5 w-1.5 rounded-full bg-deep-green"></span>
                <span>Fully recyclable circular designs</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Customer Reviews */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-4 max-w-xl mx-auto">
          <h2 className="font-serif text-3xl font-bold text-primary-dark">What our Community Says</h2>
          <p className="text-sm text-primary-dark/75">
            Real feedback from conscious buyers who have swapped their home essentials for Verdra.
          </p>
        </div>
        <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-3">
          <div className="border border-primary-dark/5 bg-white p-6 space-y-4 shadow-sm">
            <div className="flex space-x-1">
              {[...Array(5)].map((_, idx) => (
                <Star key={idx} className="h-4 w-4 fill-accent-orange text-accent-orange" />
              ))}
            </div>
            <p className="text-sm italic text-primary-dark/80 leading-relaxed">
              &ldquo;The organic flax sheets are incredibly soft and keep me cool all night. Knowing they were woven ethically makes them even better.&rdquo;
            </p>
            <div>
              <span className="block text-sm font-semibold text-primary-dark">Elena R.</span>
              <span className="text-xs text-primary-dark/55">Verified Buyer</span>
            </div>
          </div>
          <div className="border border-primary-dark/5 bg-white p-6 space-y-4 shadow-sm">
            <div className="flex space-x-1">
              {[...Array(5)].map((_, idx) => (
                <Star key={idx} className="h-4 w-4 fill-accent-orange text-accent-orange" />
              ))}
            </div>
            <p className="text-sm italic text-primary-dark/80 leading-relaxed">
              &ldquo;I swapped my kitchen jars for the cork storage set. Not only did it clean up my pantry aesthetics, but the quality is also top-tier.&rdquo;
            </p>
            <div>
              <span className="block text-sm font-semibold text-primary-dark">Marcus G.</span>
              <span className="text-xs text-primary-dark/55">Verified Buyer</span>
            </div>
          </div>
          <div className="border border-primary-dark/5 bg-white p-6 space-y-4 shadow-sm">
            <div className="flex space-x-1">
              {[...Array(5)].map((_, idx) => (
                <Star key={idx} className="h-4 w-4 fill-accent-orange text-accent-orange" />
              ))}
            </div>
            <p className="text-sm italic text-primary-dark/80 leading-relaxed">
              &ldquo;Customer support was stellar. One of my clay pots arrived cracked, and they dispatched a replacement offset package within hours.&rdquo;
            </p>
            <div>
              <span className="block text-sm font-semibold text-primary-dark">Sophia W.</span>
              <span className="text-xs text-primary-dark/55">Verified Buyer</span>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}

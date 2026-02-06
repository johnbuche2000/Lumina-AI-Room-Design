import React, { useState, useMemo } from 'react';
import { Product, DesignResult } from '../types';
import { MOCK_PRODUCT_DATABASE } from '../constants';
import Button from '../components/Button';

interface ShopProps {
  savedDesigns: DesignResult[];
  onAddToCart: (product: Product, quantity: number) => void;
}

const CATEGORIES = ['All', 'Sofa', 'Chair', 'Table', 'Lighting', 'Rug', 'Decor', 'Storage'];

const Shop: React.FC<ShopProps> = ({ savedDesigns, onAddToCart }) => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Extract unique products from user's designs
  const userDesignProducts = useMemo(() => {
    const allProducts = savedDesigns.flatMap(d => d.products);
    const uniqueProducts = new Map();
    allProducts.forEach(p => {
        if (!uniqueProducts.has(p.id)) {
            uniqueProducts.set(p.id, p);
        }
    });
    return Array.from(uniqueProducts.values());
  }, [savedDesigns]);

  // Combine user products with the catalog for a full shop experience
  const displayProducts = useMemo(() => {
    // Start with catalog
    let products = [...MOCK_PRODUCT_DATABASE];
    
    // Add any unique items from designs that might not be in the base mock DB (if dynamic generation existed)
    // For this prototype, MOCK_PRODUCT_DATABASE acts as the source of truth, 
    // but we prioritize identifying items the user has actually "seen" in their designs.
    
    // Filter by Category
    if (selectedCategory !== 'All') {
        products = products.filter(p => p.category.includes(selectedCategory) || p.name.includes(selectedCategory));
    }

    // Filter by Search
    if (searchQuery) {
        const lowerQ = searchQuery.toLowerCase();
        products = products.filter(p => 
            p.name.toLowerCase().includes(lowerQ) || 
            p.retailer.toLowerCase().includes(lowerQ)
        );
    }

    return products;
  }, [selectedCategory, searchQuery]);

  return (
    <div className="pt-20 pb-24 px-4 max-w-7xl mx-auto min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Shop</h1>
        <p className="text-slate-500 mt-1">Discover furniture and decor from top retailers like Wayfair, Ikea, and more.</p>
      </div>

      {/* Search and Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4 mb-8 items-center justify-between sticky top-20 z-20 bg-gray-50/95 backdrop-blur py-4">
        
        {/* Category Pills */}
        <div className="flex overflow-x-auto gap-2 w-full md:w-auto no-scrollbar pb-2 md:pb-0">
            {CATEGORIES.map(cat => (
                <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-bold transition-all ${
                        selectedCategory === cat 
                        ? 'bg-slate-900 text-white shadow-md' 
                        : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-400'
                    }`}
                >
                    {cat}
                </button>
            ))}
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
            <input 
                type="text" 
                placeholder="Search furniture..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-orange-500 outline-none bg-white"
            />
            <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
        </div>
      </div>

      {/* "From Your Designs" Section - Only show if user has designs */}
      {userDesignProducts.length > 0 && selectedCategory === 'All' && !searchQuery && (
        <div className="mb-12 animate-fade-in-up">
            <div className="flex items-center gap-2 mb-4">
                <div className="bg-orange-100 p-2 rounded-lg text-orange-600">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
                </div>
                <h2 className="text-xl font-bold text-slate-900">Curated from Your Designs</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
                {userDesignProducts.slice(0, 5).map(product => (
                    <ProductCard key={`curated-${product.id}`} product={product} onAddToCart={onAddToCart} />
                ))}
            </div>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 animate-fade-in-up">
        {displayProducts.map(product => (
            <ProductCard key={product.id} product={product} onAddToCart={onAddToCart} />
        ))}
      </div>

      {displayProducts.length === 0 && (
          <div className="text-center py-20 text-slate-500">
              <p>No products found matching "{searchQuery}".</p>
          </div>
      )}
    </div>
  );
};

const ProductCard: React.FC<{ product: Product; onAddToCart: (p: Product, q: number) => void }> = ({ product, onAddToCart }) => (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden group hover:shadow-lg transition-all flex flex-col">
        <div className="relative aspect-square bg-slate-100 overflow-hidden">
            <img 
                src={product.image_url} 
                alt={product.name} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
            />
            {product.stock_status === 'Low Stock' && (
                <div className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider">
                    Low Stock
                </div>
            )}
        </div>
        <div className="p-4 flex-1 flex flex-col">
            <div className="flex justify-between items-start mb-1">
                <p className="text-xs text-slate-500 uppercase font-semibold tracking-wider">{product.retailer}</p>
                {product.model_3d_url && (
                    <span className="text-[10px] bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded font-bold flex items-center gap-1">
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" /></svg>
                        AR
                    </span>
                )}
            </div>
            <h3 className="text-sm font-bold text-slate-900 line-clamp-2 mb-2">{product.name}</h3>
            
            <div className="mt-auto pt-3 flex justify-between items-center border-t border-slate-50">
                <p className="text-lg font-bold text-slate-900">${product.price.toFixed(2)}</p>
                <button 
                    onClick={() => onAddToCart(product, 1)}
                    className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center hover:bg-orange-600 hover:text-white transition-colors"
                >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                </button>
            </div>
        </div>
    </div>
);

export default Shop;
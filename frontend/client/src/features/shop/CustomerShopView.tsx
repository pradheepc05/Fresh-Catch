import React, { useState, useMemo } from 'react';
import { 
  Filter, 
  Grid, 
  List, 
  Search, 
  SlidersHorizontal, 
  X, 
  RotateCcw, 
  Star, 
  Zap, 
  Scissors,
  ShoppingBag
} from 'lucide-react';
import { useCustomer } from '@client/hooks/CustomerContext';
import { CustomerProductCard } from '@client/components/CustomerProductCard';
import { INITIAL_PRODUCTS, INITIAL_CATEGORIES } from '@fresh-catch/shared/constants/mockData';
import { Product } from '@fresh-catch/shared/types';

export const CustomerShopView: React.FC = () => {
  const { 
    searchQuery, 
    setSearchQuery, 
    selectedCategory, 
    setSelectedCategory,
    selectedFreshness,
    setSelectedFreshness,
    addToCart,
    toggleWishlist,
    isWishlisted,
    setQuickViewProduct,
    products,
    categories
  } = useCustomer();

  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [maxPrice, setMaxPrice] = useState<number>(5000);
  const [sortBy, setSortBy] = useState<'featured' | 'price_low' | 'price_high' | 'rating' | 'popular'>('featured');
  const [minRating, setMinRating] = useState<number>(0);

  // Filter & Sort Products
  const filteredProducts = useMemo(() => {
    return (products || []).filter(product => {
      // Search query
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesName = product.name.toLowerCase().includes(query);
        const matchesCategory = product.category.toLowerCase().includes(query);
        const matchesDesc = product.description.toLowerCase().includes(query);
        if (!matchesName && !matchesCategory && !matchesDesc) return false;
      }

      // Category filter
      if (selectedCategory && selectedCategory !== 'All') {
        if (product.category.toLowerCase() !== selectedCategory.toLowerCase()) return false;
      }

      // Freshness filter
      if (selectedFreshness !== 'All') {
        if (product.freshnessStatus !== selectedFreshness) return false;
      }

      // Price filter
      if (product.sellingPrice > maxPrice) return false;

      // Rating filter
      if (product.rating < minRating) return false;

      return true;
    }).sort((a, b) => {
      if (sortBy === 'price_low') return a.sellingPrice - b.sellingPrice;
      if (sortBy === 'price_high') return b.sellingPrice - a.sellingPrice;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'popular') return b.totalSold - a.totalSold;
      return 0; // default featured
    });
  }, [searchQuery, selectedCategory, selectedFreshness, maxPrice, minRating, sortBy]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory(null);
    setSelectedFreshness('All');
    setMaxPrice(5000);
    setMinRating(0);
    setSortBy('featured');
  };

  return (
    <div className="space-y-6 pb-12 animate-fadeIn">
      
      {/* Page Header Bar */}
      <div className="bg-gradient-to-r from-[#14532D] to-[#15803D] rounded-3xl p-6 sm:p-8 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
        <div>
          <span className="text-xs font-black uppercase text-emerald-100 tracking-wider">Online Harbor Store</span>
          <h1 className="text-2xl sm:text-3xl font-black">Seafood Catalog</h1>
          <p className="text-xs text-slate-300 mt-1">
            Showing {filteredProducts.length} fresh wild-caught items available for express cold-chain delivery.
          </p>
        </div>

        {/* View Layout Switcher & Sort Selector */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
          <select 
            value={sortBy}
            onChange={(e: any) => setSortBy(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-white text-xs font-bold rounded-xl px-3 py-2 focus:outline-none focus:ring-1 focus:ring-[#15803D]"
          >
            <option value="featured">Sort by: Featured</option>
            <option value="price_low">Price: Low to High</option>
            <option value="price_high">Price: High to Low</option>
            <option value="rating">Customer Rating</option>
            <option value="popular">Best Sellers</option>
          </select>

          <div className="flex items-center bg-slate-800 border border-slate-700 rounded-xl p-1 gap-1">
            <button 
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                viewMode === 'grid' ? 'bg-[#15803D] text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Grid View"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                viewMode === 'list' ? 'bg-[#15803D] text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Filters Sidebar */}
        <div className="space-y-6 bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-700/80 h-fit">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700">
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#15803D]" />
              <span>Filters</span>
            </h3>
            <button 
              onClick={resetFilters}
              className="text-[11px] text-slate-400 hover:text-[#15803D] flex items-center gap-1 font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>

          {/* Categories Filter */}
          <div className="space-y-2">
            <label className="block text-xs font-black uppercase tracking-wider text-slate-400">Category</label>
            <div className="space-y-1">
              <button
                onClick={() => setSelectedCategory('All')}
                className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  !selectedCategory || selectedCategory === 'All'
                    ? 'bg-[#15803D] text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                All Categories
              </button>
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.name)}
                  className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    selectedCategory === cat.name
                      ? 'bg-[#15803D] text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Freshness Filter */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-700">
            <label className="block text-xs font-black uppercase tracking-wider text-slate-400">Freshness Status</label>
            <div className="space-y-1 text-xs font-semibold">
              {['All', 'Fresh Catch Today', 'Chilled 0-4°C', 'Frozen -18°C', 'Sun Dried'].map(status => (
                <label key={status} className="flex items-center gap-2 text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input 
                    type="radio" 
                    name="freshness" 
                    checked={selectedFreshness === status} 
                    onChange={() => setSelectedFreshness(status)}
                    className="accent-[#15803D]"
                  />
                  <span>{status}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Price Range Slider */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-700">
            <div className="flex justify-between items-center text-xs font-black">
              <span className="uppercase tracking-wider text-slate-400">Max Price</span>
              <span className="text-[#15803D]">₹{maxPrice}</span>
            </div>
            <input 
              type="range" 
              min="200" 
              max="5000" 
              step="100"
              value={maxPrice} 
              onChange={e => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#15803D]"
            />
          </div>

          {/* Rating Filter */}
          <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-700">
            <label className="block text-xs font-black uppercase tracking-wider text-slate-400">Minimum Rating</label>
            <div className="flex items-center gap-2">
              {[0, 4, 4.5].map(stars => (
                <button
                  key={stars}
                  onClick={() => setMinRating(stars)}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    minRating === stars
                      ? 'bg-amber-500 text-white'
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {stars === 0 ? 'Any' : `${stars}★ & up`}
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Product Catalog Grid / List */}
        <div className="lg:col-span-3">
          {filteredProducts.length === 0 ? (
            <div className="bg-white dark:bg-slate-800 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="w-16 h-16 bg-emerald-50 text-[#15803D] rounded-full flex items-center justify-center mx-auto">
                <Search className="w-8 h-8" />
              </div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-lg">No Seafood Found</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                No products match your active search or filter criteria. Try resetting filters.
              </p>
              <button
                onClick={resetFilters}
                className="px-5 py-2.5 rounded-xl bg-[#15803D] text-white text-xs font-bold cursor-pointer"
              >
                Clear All Filters
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map(product => (
                <CustomerProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredProducts.map(product => (
                <div 
                  key={product.id}
                  className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-700/80 flex flex-col sm:flex-row items-center gap-4 hover:shadow-lg transition-all"
                >
                  <img src={product.images[0]} alt={product.name} className="w-24 h-24 rounded-xl object-cover shrink-0" />
                  <div className="flex-1 space-y-1 text-center sm:text-left">
                    <span className="text-[10px] font-black uppercase text-[#15803D]">{product.category}</span>
                    <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">{product.name}</h3>
                    <p className="text-xs text-slate-400 line-clamp-1">{product.description}</p>
                    <div className="flex items-center gap-3 justify-center sm:justify-start text-xs pt-1">
                      <span className="text-amber-500 font-extrabold flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        <span>{product.rating}</span>
                      </span>
                      <span className="text-emerald-600 font-bold">{product.freshnessStatus}</span>
                    </div>
                  </div>
                  <div className="text-right space-y-2 shrink-0">
                    <span className="text-xl font-black text-[#15803D] block">₹{product.sellingPrice} / {product.weight}{product.unit}</span>
                    <button 
                      onClick={() => addToCart(product)}
                      className="px-5 py-2 rounded-xl bg-[#15803D] text-white text-xs font-bold shadow-md cursor-pointer"
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

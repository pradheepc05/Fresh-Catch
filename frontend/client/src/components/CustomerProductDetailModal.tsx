import React, { useState } from 'react';
import { 
  X, 
  Star, 
  ShieldCheck, 
  Zap, 
  MapPin, 
  Scissors, 
  ShoppingBag, 
  Heart, 
  Truck, 
  Check, 
  Sparkles,
  Utensils,
  Flame,
  Award
} from 'lucide-react';
import { Product, SeafoodCutPreference } from '@fresh-catch/shared/types';
import { useCustomer } from '@client/hooks/CustomerContext';

export const CustomerProductDetailModal: React.FC = () => {
  const { 
    quickViewProduct, 
    setQuickViewProduct, 
    addToCart, 
    toggleWishlist, 
    isWishlisted 
  } = useCustomer();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedWeight, setSelectedWeight] = useState<string>('1 kg');
  const [weightKg, setWeightKg] = useState<number>(1);
  const [quantity, setQuantity] = useState(1);

  if (!quickViewProduct) return null;

  const product = quickViewProduct;
  const isLiked = isWishlisted(product.id);

  const calculatedPrice = Math.round(product.sellingPrice * weightKg * quantity);
  const calculatedMrp = Math.round(product.mrp * weightKg * quantity);
  const discountPercent = calculatedMrp > 0 && calculatedMrp > calculatedPrice 
    ? Math.round(((calculatedMrp - calculatedPrice) / calculatedMrp) * 100)
    : (product.discount || 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn overflow-y-auto">
      <div className="bg-white dark:bg-slate-800 rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 dark:border-slate-700 p-6 sm:p-8 relative">
        
        {/* Close Button */}
        <button
          onClick={() => setQuickViewProduct(null)}
          className="absolute top-4 right-4 p-2 rounded-2xl bg-slate-100 dark:bg-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="aspect-4/3 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-900 relative shadow-inner">
              <img 
                src={product.images[activeImageIndex] || product.images[0]} 
                alt={product.name}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-3 left-3 px-3 py-1 rounded-xl bg-slate-900/80 backdrop-blur-md text-emerald-400 text-xs font-bold flex items-center gap-1.5 border border-emerald-500/30">
                <Zap className="w-3.5 h-3.5 text-yellow-400" />
                <span>{product.freshnessStatus}</span>
              </span>
            </div>

            {/* Thumbnail Strip */}
            {product.images.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                      activeImageIndex === idx ? 'border-[#15803D] scale-105' : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="thumb" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Harbor Info Badge */}
            <div className="bg-emerald-50 dark:bg-emerald-950/40 p-3.5 rounded-2xl border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex items-start gap-2.5">
              <MapPin className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold text-emerald-950 dark:text-emerald-100">Direct From Harbour</p>
                <p className="text-[11px] text-emerald-800 dark:text-emerald-300 mt-0.5">
                  Sourced today at 04:30 AM from Parangipettai Harbour. Tested 100% chemical-free and stored at 0°C to 4°C.
                </p>
              </div>
            </div>
          </div>

          {/* Product Info & Configurator */}
          <div className="space-y-5">
            <div>
              <span className="text-xs font-extrabold uppercase text-[#15803D] tracking-wider">{product.category} • {product.subCategory}</span>
              <h2 className="text-xl font-black text-slate-900 dark:text-white mt-1 leading-tight">{product.name}</h2>
              
              <div className="flex items-center gap-4 mt-2 text-xs">
                <span className="flex items-center gap-1 text-amber-500 font-extrabold">
                  <Star className="w-4 h-4 fill-amber-400" />
                  <span>{product.rating} ({product.totalReviews} Customer Reviews)</span>
                </span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-md">
                  In Stock ({product.stockQuantity} kg available)
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {product.description}
            </p>

            {/* Weight Selection */}
            <div className="space-y-2">
              <label className="block text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
                Select Net Weight:
              </label>
              <div className="flex items-center gap-2">
                {[
                  { label: '500g Net', kg: 0.5 },
                  { label: '1 kg Net', kg: 1 },
                  { label: '2 kg Net', kg: 2 },
                  { label: '5 kg Family Pack', kg: 5 }
                ].map(w => (
                  <button
                    key={w.label}
                    onClick={() => {
                      setSelectedWeight(w.label);
                      setWeightKg(w.kg);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      selectedWeight === w.label
                        ? 'bg-[#15803D] text-white shadow-md shadow-[#15803D]/20'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200'
                    }`}
                  >
                    {w.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity Adjuster */}
            <div className="flex items-center justify-between pt-2">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Quantity:</span>
              <div className="flex items-center border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-900">
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3 py-1 text-sm font-black text-slate-600 hover:bg-slate-200 cursor-pointer"
                >
                  -
                </button>
                <span className="px-4 text-xs font-extrabold text-slate-900 dark:text-white">{quantity}</span>
                <button 
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-3 py-1 text-sm font-black text-slate-600 hover:bg-slate-200 cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            {/* Price & Primary CTA */}
            <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-4">
              <div>
                <span className="text-[10px] text-slate-400 font-bold block uppercase">Total Payable:</span>
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="text-2xl font-black text-[#15803D] dark:text-emerald-400">
                    ₹{calculatedPrice.toLocaleString('en-IN')}
                  </span>
                  {calculatedMrp > calculatedPrice && (
                    <span className="text-xs text-slate-400 line-through">
                      ₹{calculatedMrp.toLocaleString('en-IN')}
                    </span>
                  )}
                  {discountPercent > 0 && (
                    <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md">
                      {discountPercent}% OFF
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleWishlist(product.id)}
                  className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                    isLiked ? 'bg-[#15803D] text-white border-[#15803D]' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                  title="Wishlist"
                >
                  <Heart className={`w-5 h-5 ${isLiked ? 'fill-white' : ''}`} />
                </button>

                <button
                  onClick={() => {
                    addToCart(product, selectedWeight, weightKg, quantity);
                    setQuickViewProduct(null);
                  }}
                  className="px-6 py-3 rounded-2xl bg-gradient-to-r from-[#15803D] to-[#14532D] text-white font-black text-xs shadow-lg shadow-[#15803D]/20 flex items-center gap-2 hover:opacity-95 transition-all cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Cart</span>
                </button>
              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};

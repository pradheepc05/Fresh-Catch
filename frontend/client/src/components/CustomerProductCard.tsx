import React, { useState } from 'react';
import { 
  Heart, 
  ShoppingBag, 
  Star, 
  Zap, 
  Eye, 
  CheckCircle2, 
  Scissors, 
  Sparkles 
} from 'lucide-react';
import { Product, SeafoodCutPreference } from '@fresh-catch/shared/types';
import { useCustomer } from '@client/hooks/CustomerContext';

interface ProductCardProps {
  product: Product;
}

export const CustomerProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { 
    addToCart, 
    toggleWishlist, 
    isWishlisted, 
    setQuickViewProduct,
    language 
  } = useCustomer();

  const [selectedCut, setSelectedCut] = useState<SeafoodCutPreference>('Curry Cut (Medium Pieces)');
  const [selectedWeight, setSelectedWeight] = useState<string>('1 kg');
  const [weightKg, setWeightKg] = useState<number>(1);

  const isLiked = isWishlisted(product.id);

  const handleWeightChange = (weightStr: string, kg: number) => {
    setSelectedWeight(weightStr);
    setWeightKg(kg);
  };

  const calculatedPrice = Math.round(product.sellingPrice * weightKg);
  const calculatedMrp = Math.round(product.mrp * weightKg);
  const discountPercent = calculatedMrp > 0 && calculatedMrp > calculatedPrice 
    ? Math.round(((calculatedMrp - calculatedPrice) / calculatedMrp) * 100)
    : (product.discount || 0);

  return (
    <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200/80 dark:border-slate-700/80 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden group">
      
      {/* Image Container with Badges */}
      <div className="relative aspect-4/3 overflow-hidden bg-slate-100 dark:bg-slate-900">
        <img 
          src={product.images[0]} 
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />

        {/* Wishlist Button */}
        <button
          onClick={() => toggleWishlist(product.id)}
          className={`absolute top-3 right-3 p-2 rounded-2xl backdrop-blur-md transition-all shadow-md cursor-pointer ${
            isLiked 
              ? 'bg-[#15803D] text-white ring-2 ring-white' 
              : 'bg-white/80 dark:bg-slate-900/80 text-slate-700 dark:text-slate-200 hover:text-[#15803D]'
          }`}
        >
          <Heart className={`w-4 h-4 ${isLiked ? 'fill-white' : ''}`} />
        </button>

        {/* Discount Badge */}
        {discountPercent > 0 && (
          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-xl bg-[#15803D] text-white text-[10px] font-black uppercase tracking-wider shadow-md">
            {discountPercent}% OFF
          </span>
        )}

        {/* Freshness Badge */}
        <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-xl bg-slate-900/80 backdrop-blur-md text-emerald-400 text-[10px] font-bold flex items-center gap-1 border border-emerald-500/30">
          <Zap className="w-3 h-3 text-yellow-400" />
          <span>{product.freshnessStatus}</span>
        </span>

        {/* Quick View Button */}
        <button
          onClick={() => setQuickViewProduct(product)}
          className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
        >
          <span className="px-4 py-2 rounded-2xl bg-white text-slate-900 text-xs font-black flex items-center gap-1.5 shadow-lg">
            <Eye className="w-4 h-4 text-[#15803D]" />
            <span>Quick View & Details</span>
          </span>
        </button>
      </div>

      {/* Content */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
            <span className="font-bold text-[#15803D] uppercase tracking-wider">{product.category}</span>
            <span className="flex items-center gap-1 text-amber-500 font-extrabold">
              <Star className="w-3.5 h-3.5 fill-amber-400" />
              <span>{product.rating} ({product.totalReviews})</span>
            </span>
          </div>

          <h3 
            onClick={() => setQuickViewProduct(product)}
            className="font-bold text-sm text-slate-900 dark:text-white line-clamp-1 hover:text-[#15803D] cursor-pointer transition-colors"
          >
            {product.name}
          </h3>

          <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-1 leading-snug">
            {product.description}
          </p>
        </div>

        {/* Weight Selector & Pricing */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-700/60">
          <div className="flex items-center gap-1">
            {[
              { label: '500g', kg: 0.5 },
              { label: '1 kg', kg: 1 },
              { label: '2 kg', kg: 2 }
            ].map(w => (
              <button
                key={w.label}
                onClick={() => handleWeightChange(w.label, w.kg)}
                className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold cursor-pointer ${
                  selectedWeight === w.label
                    ? 'bg-[#15803D] text-white'
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                {w.label}
              </button>
            ))}
          </div>

          {/* Pricing */}
          <div className="text-right">
            <div className="flex items-baseline gap-1.5 justify-end flex-wrap">
              <span className="text-base font-black text-slate-900 dark:text-white">
                ₹{calculatedPrice.toLocaleString('en-IN')}
              </span>
              {calculatedMrp > calculatedPrice && (
                <span className="text-xs text-slate-400 line-through">
                  ₹{calculatedMrp.toLocaleString('en-IN')}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Add to Cart Button */}
        <button
          onClick={() => addToCart(product, selectedWeight, weightKg, 1)}
          className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#15803D] to-[#14532D] hover:from-[#14532D] hover:to-[#14532D] text-white font-extrabold text-xs shadow-md shadow-[#15803D]/20 flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-98"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Add to Cart • ₹{calculatedPrice}</span>
        </button>

      </div>
    </div>
  );
};

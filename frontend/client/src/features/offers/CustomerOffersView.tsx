import React from 'react';
import { 
  Tag, 
  Flame, 
  Sparkles, 
  Copy, 
  Check, 
  ShoppingBag, 
  Gift, 
  Percent, 
  Truck 
} from 'lucide-react';
import { useCustomer } from '@client/hooks/CustomerContext';
import { CustomerProductCard } from '@client/components/CustomerProductCard';

export const CustomerOffersView: React.FC = () => {
  const { setAppliedCoupon, setActiveTab, coupons, products } = useCustomer();
  const [copiedCode, setCopiedCode] = React.useState<string | null>(null);

  const comboProducts = (products || []).filter(p => p.discount > 10 || p.category === 'Combo Packs');

  const handleCopyCode = (code: string, couponObj: any) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setAppliedCoupon(couponObj);
    setTimeout(() => setCopiedCode(null), 3000);
  };

  return (
    <div className="space-y-8 pb-12 animate-fadeIn">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-[#15803D] via-[#166534] to-[#14532D] rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-black uppercase text-emerald-100 tracking-wider">Festival & Combo Savings</span>
          <h1 className="text-2xl sm:text-3xl font-black">Fresh Catch Special Offers & Coupons</h1>
          <p className="text-xs text-white/90 mt-1">
            Enjoy up to 25% OFF on harbour combos, free cold-chain shipping, and instant cashback!
          </p>
        </div>
        <div className="flex items-center gap-2 bg-white text-[#14532D] px-4 py-2 rounded-2xl font-black text-xs shrink-0 shadow-md">
          <Gift className="w-4 h-4 text-[#15803D]" />
          <span>Active Promo Codes Below</span>
        </div>
      </div>

      {/* Coupon Cards Grid */}
      <div className="space-y-4">
        <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
          <Tag className="w-5 h-5 text-[#15803D]" />
          <span>Available Promo Coupons</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {coupons.map(coupon => (
            <div 
              key={coupon.id}
              className="bg-white dark:bg-slate-800 p-5 rounded-3xl border-2 border-dashed border-[#15803D]/40 hover:border-[#15803D] shadow-sm transition-all space-y-3 relative overflow-hidden"
            >
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-[#15803D] dark:text-emerald-300 font-mono font-black text-xs">
                  {coupon.code}
                </span>
                <span className="text-xs font-extrabold text-[#15803D]">
                  {coupon.type === 'Flat' ? `₹${coupon.value} FLAT OFF` : `${coupon.value}% DISCOUNT`}
                </span>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">{coupon.description}</p>
              
              <div className="text-[10px] text-slate-400 border-t border-slate-100 dark:border-slate-700 pt-2 flex justify-between">
                <span>Min Order: ₹{coupon.minOrderValue}</span>
                <span>Expires: {coupon.expiryDate}</span>
              </div>

              <button
                onClick={() => handleCopyCode(coupon.code, coupon)}
                className="w-full py-2.5 rounded-xl bg-[#15803D] hover:bg-emerald-700 text-white text-xs font-black shadow-md flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                {copiedCode === coupon.code ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-300" />
                    <span>Coupon Applied to Cart!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Apply Coupon Code</span>
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Special Combo Seafood Packs */}
      <div className="space-y-4 pt-4">
        <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
          <Flame className="w-5 h-5 text-[#15803D]" />
          <span>Discounted Seafood Combos</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {comboProducts.map(product => (
            <CustomerProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>

    </div>
  );
};

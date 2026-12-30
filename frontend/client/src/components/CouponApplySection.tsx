import React, { useState } from 'react';
import { Tag, Check, X, ChevronDown, ChevronUp, Sparkles, Percent, AlertCircle } from 'lucide-react';
import { useCustomer } from '@client/hooks/CustomerContext';
import { useNotifications } from '@client/hooks/NotificationContext';
import { Coupon } from '@fresh-catch/shared/types';

interface CouponApplySectionProps {
  compact?: boolean;
}

export const CouponApplySection: React.FC<CouponApplySectionProps> = ({ compact = false }) => {
  const { coupons, appliedCoupon, setAppliedCoupon, cartSubtotal, deliveryDistanceKm, deliveryOption } = useCustomer();
  const { addToast } = useNotifications();

  const [inputCode, setInputCode] = useState('');
  const [showAvailableModal, setShowAvailableModal] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const shippingFee = deliveryOption === 'pickup' ? 0 : deliveryDistanceKm * 10;

  // Calculate discount for a given coupon
  const computeDiscount = (coupon: Coupon) => {
    if (cartSubtotal < (coupon.minOrderValue || 0)) return 0;
    if (coupon.type === 'Percentage') {
      let d = Math.round((cartSubtotal * coupon.value) / 100);
      if (coupon.maxDiscount && d > coupon.maxDiscount) d = coupon.maxDiscount;
      return d;
    } else if (coupon.type === 'Flat') {
      return coupon.value;
    } else if (coupon.type === 'Free Shipping') {
      return shippingFee;
    }
    return coupon.value;
  };

  const handleApplyCode = (codeToApply: string) => {
    setErrorMsg('');
    const cleanCode = codeToApply.trim().toUpperCase();
    if (!cleanCode) {
      setErrorMsg('Please enter a valid coupon code.');
      return;
    }

    const found = coupons.find(c => c.code.toUpperCase() === cleanCode && c.isActive);
    if (!found) {
      setErrorMsg(`Invalid promo code "${cleanCode}". Please check and try again.`);
      addToast(`Coupon "${cleanCode}" not found or expired`, 'error');
      return;
    }

    if (cartSubtotal < (found.minOrderValue || 0)) {
      const needed = found.minOrderValue - cartSubtotal;
      const msg = `Min order of ₹${found.minOrderValue} required. Add ₹${needed} more to apply ${found.code}.`;
      setErrorMsg(msg);
      addToast(msg, 'warning');
      return;
    }

    setAppliedCoupon(found);
    setInputCode('');
    setShowAvailableModal(false);
    const savings = computeDiscount(found);
    addToast(`Offer code "${found.code}" applied! You saved ₹${savings}`, 'success');
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    addToast('Coupon code removed', 'info');
  };

  const currentDiscount = appliedCoupon ? computeDiscount(appliedCoupon) : 0;
  const activeCoupons = coupons.filter(c => c.isActive);

  return (
    <div className="bg-slate-50 dark:bg-slate-800/70 rounded-2xl border border-slate-200 dark:border-slate-700/80 p-3.5 space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-black text-slate-900 dark:text-white">
          <Tag className="w-4 h-4 text-[#15803D]" />
          <span>Offers & Promo Coupons</span>
        </div>
        {activeCoupons.length > 0 && !appliedCoupon && (
          <button
            type="button"
            onClick={() => setShowAvailableModal(!showAvailableModal)}
            className="text-[11px] font-extrabold text-[#15803D] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>View All ({activeCoupons.length})</span>
            {showAvailableModal ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        )}
      </div>

      {/* If Coupon Applied */}
      {appliedCoupon ? (
        <div className="bg-emerald-50 dark:bg-emerald-950/60 p-3 rounded-xl border border-emerald-200 dark:border-emerald-800/80 flex items-center justify-between gap-2 animate-fadeIn">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-emerald-500 text-white flex items-center justify-center shrink-0">
              <Check className="w-4 h-4 stroke-[3]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-black text-xs text-emerald-900 dark:text-emerald-100 uppercase tracking-wide">
                  {appliedCoupon.code}
                </span>
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-200 dark:bg-emerald-800 text-emerald-900 dark:text-emerald-100 font-extrabold">
                  Applied
                </span>
              </div>
              <p className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 truncate">
                Saved ₹{currentDiscount.toLocaleString('en-IN')} on this order!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRemoveCoupon}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
            title="Remove Coupon"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        /* Input Code Form */
        <div className="space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              value={inputCode}
              onChange={(e) => {
                setInputCode(e.target.value.toUpperCase());
                setErrorMsg('');
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleApplyCode(inputCode);
                }
              }}
              placeholder="Enter Promo Code (e.g. FESTIVAL25)"
              className="flex-1 p-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-bold uppercase tracking-wider focus:outline-none focus:border-[#15803D]"
            />
            <button
              type="button"
              onClick={() => handleApplyCode(inputCode)}
              className="px-4 py-2 bg-[#15803D] hover:bg-[#14532D] text-white rounded-xl text-xs font-black transition-all cursor-pointer shadow-xs shrink-0"
            >
              Apply
            </button>
          </div>

          {errorMsg && (
            <p className="text-[11px] font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errorMsg}</span>
            </p>
          )}
        </div>
      )}

      {/* Available Coupon List Accordion / Modal */}
      {showAvailableModal && !appliedCoupon && activeCoupons.length > 0 && (
        <div className="pt-2 border-t border-slate-200 dark:border-slate-700 space-y-2 max-h-56 overflow-y-auto animate-fadeIn">
          <p className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">
            Available Offers for You:
          </p>
          {activeCoupons.map((coupon) => {
            const isEligible = cartSubtotal >= (coupon.minOrderValue || 0);
            const savings = computeDiscount(coupon);

            return (
              <div
                key={coupon.id}
                className="bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700/80 flex items-center justify-between gap-2"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-black text-xs text-[#15803D] bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-900">
                      {coupon.code}
                    </span>
                    <span className="text-[10px] font-bold text-slate-500 truncate">
                      {coupon.type === 'Percentage' ? `${coupon.value}% OFF` : coupon.type === 'Flat' ? `₹${coupon.value} OFF` : 'Free Shipping'}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-600 dark:text-slate-400 truncate mt-1">
                    {coupon.description}
                  </p>
                  {!isEligible && (
                    <p className="text-[9px] font-bold text-amber-600 dark:text-amber-400 mt-0.5">
                      Min order ₹{coupon.minOrderValue} (Add ₹{coupon.minOrderValue - cartSubtotal} more)
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!isEligible}
                  onClick={() => handleApplyCode(coupon.code)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all shrink-0 cursor-pointer ${
                    isEligible
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {isEligible ? 'Apply' : 'Locked'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

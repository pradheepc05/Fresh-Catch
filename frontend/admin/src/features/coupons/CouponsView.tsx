import React, { useState } from 'react';
import { Plus, Ticket, CheckCircle2, Clock, Trash2, Flame, Sparkles, Save, Eye, EyeOff, Tag } from 'lucide-react';
import { Coupon, FlashSaleOffer } from '@fresh-catch/shared/types';
import { Modal } from '@admin/components/Modal';
import { useNotifications } from '@client/hooks/NotificationContext';
import { useCustomer } from '@client/hooks/CustomerContext';

interface CouponsViewProps {
  coupons: Coupon[];
  onAddCoupon: (c: Coupon) => void;
  onDeleteCoupon: (id: string) => void;
}

export const CouponsView: React.FC<CouponsViewProps> = ({
  coupons,
  onAddCoupon,
  onDeleteCoupon
}) => {
  const { addToast } = useNotifications();
  const { flashSaleOffer, updateFlashSaleOffer } = useCustomer();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Admin Flash Sale Offer Banner Form State
  const [offerForm, setOfferForm] = useState<FlashSaleOffer>({
    badge: flashSaleOffer?.badge || "TODAY'S HARBOR FLASH SALE",
    title: flashSaleOffer?.title || "Fresh Seer Fish & Jumbo Tiger Prawns Up To 25% OFF!",
    subtitle: flashSaleOffer?.subtitle || "Direct morning catch from Parangipettai Harbour. Price increases once daily quota sells out.",
    isActive: flashSaleOffer?.isActive ?? true,
    hours: flashSaleOffer?.hours ?? 1,
    minutes: flashSaleOffer?.minutes ?? 48,
    seconds: flashSaleOffer?.seconds ?? 30,
    discountPercentage: flashSaleOffer?.discountPercentage ?? 25
  });

  const handleSaveFlashOffer = (e: React.FormEvent) => {
    e.preventDefault();
    updateFlashSaleOffer(offerForm);
    addToast("Flash Sale Offer Banner Updated & Live in Customer Session!", "success");
  };

  const [formData, setFormData] = useState({
    code: 'FESTIVAL25',
    description: 'Festival Special Flat 25% OFF on Combo Packs',
    type: 'Percentage' as 'Percentage' | 'Flat' | 'Free Shipping' | 'Combo',
    value: 25,
    minOrderValue: 1499,
    maxDiscount: 400,
    usageLimit: 300,
    expiryDate: '2026-11-01'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.code) return;

    const newC: Coupon = {
      id: `COUP-${Math.floor(10 + Math.random() * 90)}`,
      code: formData.code.toUpperCase(),
      description: formData.description,
      type: formData.type,
      value: formData.value,
      minOrderValue: formData.minOrderValue,
      maxDiscount: formData.maxDiscount,
      usageLimit: formData.usageLimit,
      timesUsed: 0,
      expiryDate: formData.expiryDate,
      isActive: true
    };

    onAddCoupon(newC);
    addToast(`Created Coupon Code: ${newC.code}`, 'success');
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-8 animate-fadeIn pb-10">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <Ticket className="w-6 h-6 text-[#E7180B]" />
            <span>Offers, Flash Sales & Promo Coupons Manager</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Control homepage flash sale offer session banners, percentage discounts, flat cashback, & promo codes.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#E7180B] hover:bg-[#C51105] text-white text-xs font-bold shadow-md transition-colors shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Promo Coupon</span>
        </button>
      </div>

      {/* Admin Flash Sale Banner Control Section */}
      <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700/80 p-6 shadow-md space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700/60">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-red-100 dark:bg-red-950/60 text-[#E7180B] flex items-center justify-center">
              <Flame className="w-5 h-5 fill-[#E7180B]" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                Live Storefront Flash Sale Offer Session Banner
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Customize the red hero offer banner displayed to all customers on the storefront homepage.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOfferForm(prev => ({ ...prev, isActive: !prev.isActive }))}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
                offerForm.isActive 
                  ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                  : 'bg-slate-100 dark:bg-slate-900 text-slate-500 border border-slate-200 dark:border-slate-700'
              }`}
            >
              {offerForm.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{offerForm.isActive ? 'Banner Active' : 'Banner Hidden'}</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleSaveFlashOffer} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-extrabold text-slate-700 dark:text-slate-300 mb-1">
                Badge / Tag Text
              </label>
              <input
                type="text"
                required
                value={offerForm.badge}
                onChange={e => setOfferForm({ ...offerForm, badge: e.target.value })}
                placeholder="e.g. TODAY'S HARBOR FLASH SALE"
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-bold"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-extrabold text-slate-700 dark:text-slate-300 mb-1">
                Banner Headline / Title
              </label>
              <input
                type="text"
                required
                value={offerForm.title}
                onChange={e => setOfferForm({ ...offerForm, title: e.target.value })}
                placeholder="e.g. Fresh Seer Fish & Jumbo Tiger Prawns Up To 25% OFF!"
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-bold"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-slate-700 dark:text-slate-300 mb-1">
              Banner Subtitle / Offer Details
            </label>
            <input
              type="text"
              required
              value={offerForm.subtitle}
              onChange={e => setOfferForm({ ...offerForm, subtitle: e.target.value })}
              placeholder="e.g. Direct morning catch from Parangipettai Harbour. Price increases once daily quota sells out."
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-xs"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-1">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">Discount %</label>
              <input
                type="number"
                min="0"
                max="100"
                value={offerForm.discountPercentage || 25}
                onChange={e => setOfferForm({ ...offerForm, discountPercentage: Number(e.target.value) })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">Timer Hours</label>
              <input
                type="number"
                min="0"
                max="72"
                value={offerForm.hours}
                onChange={e => setOfferForm({ ...offerForm, hours: Number(e.target.value) })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-bold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 mb-1">Timer Minutes</label>
              <input
                type="number"
                min="0"
                max="59"
                value={offerForm.minutes}
                onChange={e => setOfferForm({ ...offerForm, minutes: Number(e.target.value) })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-bold"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-extrabold text-xs shadow-md hover:bg-slate-800 dark:hover:bg-white transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
                <span>Save & Publish Banner</span>
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Promo Coupons Section Header */}
      <div>
        <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
          <Tag className="w-5 h-5 text-emerald-500" />
          <span>Active Customer Promo Coupon Codes ({coupons.length})</span>
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {coupons.map(c => (
          <div key={c.id} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/60 p-5 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono font-black text-base px-3 py-1 rounded-xl bg-red-50 dark:bg-red-950/50 text-[#E7180B] dark:text-red-300 border border-red-200 dark:border-red-800/50">
                  {c.code}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                  {c.type}
                </span>
              </div>

              <p className="text-xs text-slate-700 dark:text-slate-200 font-bold mt-2">{c.description}</p>

              <div className="mt-4 grid grid-cols-2 gap-2 text-[11px] text-slate-500 bg-slate-50 dark:bg-slate-900/40 p-3 rounded-xl">
                <div>
                  <span className="block text-[9px] font-bold text-slate-400 uppercase">Discount Value</span>
                  <span className="font-black text-slate-900 dark:text-white">{c.type === 'Percentage' ? `${c.value}% OFF` : `₹${c.value} OFF`}</span>
                </div>
                <div>
                  <span className="block text-[9px] font-bold text-slate-400 uppercase">Min Order</span>
                  <span className="font-bold text-slate-900 dark:text-white">₹{c.minOrderValue}</span>
                </div>
                <div>
                  <span className="block text-[9px] font-bold text-slate-400 uppercase">Usage Limit</span>
                  <span className="font-semibold">{c.timesUsed} / {c.usageLimit} Used</span>
                </div>
                <div>
                  <span className="block text-[9px] font-bold text-slate-400 uppercase">Expires On</span>
                  <span className="font-semibold">{c.expiryDate}</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
              <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Active Campaign
              </span>
              <button
                onClick={() => {
                  onDeleteCoupon(c.id);
                  addToast(`Deleted coupon ${c.code}`, 'warning');
                }}
                className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create Campaign Promo Coupon"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Coupon Code *</label>
              <input
                type="text"
                required
                value={formData.code}
                onChange={e => setFormData({ ...formData, code: e.target.value })}
                placeholder="e.g. SEAFOOD25"
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white font-mono uppercase"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Discount Type</label>
              <select
                value={formData.type}
                onChange={e => setFormData({ ...formData, type: e.target.value as any })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              >
                <option value="Percentage">Percentage Discount (%)</option>
                <option value="Flat">Flat Discount (₹)</option>
                <option value="Free Shipping">Free Shipping</option>
                <option value="Combo">Combo Package Offer</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Offer Description *</label>
            <input
              type="text"
              required
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Discount Value</label>
              <input
                type="number"
                value={formData.value}
                onChange={e => setFormData({ ...formData, value: Number(e.target.value) })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Min Order Value (₹)</label>
              <input
                type="number"
                value={formData.minOrderValue}
                onChange={e => setFormData({ ...formData, minOrderValue: Number(e.target.value) })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Usage Limit</label>
              <input
                type="number"
                value={formData.usageLimit}
                onChange={e => setFormData({ ...formData, usageLimit: Number(e.target.value) })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Expiration Date</label>
            <input
              type="date"
              value={formData.expiryDate}
              onChange={e => setFormData({ ...formData, expiryDate: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl font-bold bg-[#E7180B] hover:bg-[#C51105] text-white shadow-md"
            >
              Launch Coupon
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

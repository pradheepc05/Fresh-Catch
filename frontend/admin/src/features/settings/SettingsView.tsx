import React, { useState, useEffect } from 'react';
import { Save, Building, Truck, RotateCcw, AlertTriangle } from 'lucide-react';
import { useNotifications } from '@client/hooks/NotificationContext';
import { useCustomer } from '@client/hooks/CustomerContext';
import { apiService } from '@fresh-catch/api-client/apiService';

export const SettingsView: React.FC = () => {
  const { addToast } = useNotifications();
  const { refreshData } = useCustomer();
  const [isRestoring, setIsRestoring] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [companySettings, setCompanySettings] = useState({
    name: 'Fresh Catch Admin Engine',
    legalEntity: 'Fresh Catch Marine & Fresh Foods Pvt Ltd',
    gstin: '27AAACC1234F1Z5',
    fssaiLicense: '11521001000888',
    currency: 'INR (₹)',
    timezone: 'Asia/Kolkata (IST)',
    address: 'Pier 12, Sassoon Dock Harbour, Colaba, Mumbai, Maharashtra 400005',
    phone: '+91 1800 777 8888',
    email: 'admin@freshcatch.com',
    deliveryFeeStandard: 49,
    deliveryFeeExpress: 99,
    freeShippingThreshold: 999,
    taxRateGST: 5
  });

  useEffect(() => {
    let active = true;
    apiService.getSettings()
      .then((saved) => {
        if (active && saved && Object.keys(saved).length > 0) {
          setCompanySettings((prev) => ({ ...prev, ...saved }));
        }
      })
      .catch(() => {
        // Keep defaults if settings have not been saved yet
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      await apiService.updateSettings(companySettings);
      addToast('Saved System & Platform Settings successfully!', 'success');
    } catch (err: any) {
      addToast(err.message || 'Failed to save settings', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleRestoreDatabase = async () => {
    if (!window.confirm('Are you sure you want to restore the platform database to default factory state? All demo products, categories, coupons, and orders will be reset to initial state.')) {
      return;
    }
    try {
      setIsRestoring(true);
      const res = await apiService.restoreSystemData();
      await refreshData();
      addToast(res.message || 'System database restored to default state!', 'success');
    } catch (err: any) {
      addToast(err.message || 'Failed to restore database', 'error');
    } finally {
      setIsRestoring(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-10">
      <div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          System Platform Configuration & Compliance Settings
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Manage GST tax rates, FSSAI licensing, delivery fee thresholds, Razorpay/Stripe API keys, and database backup routines.
        </p>
      </div>

      <form onSubmit={handleSaveSettings} className="space-y-6 text-xs">
        {/* Company & Legal Compliance */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/60 shadow-xs space-y-4">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-3">
            <Building className="w-4 h-4 text-[#E7180B]" /> Company & Legal Compliance
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Company Trade Name</label>
              <input
                type="text"
                value={companySettings.name}
                onChange={e => setCompanySettings({ ...companySettings, name: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">GSTIN Number</label>
              <input
                type="text"
                value={companySettings.gstin}
                onChange={e => setCompanySettings({ ...companySettings, gstin: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">FSSAI License No.</label>
              <input
                type="text"
                value={companySettings.fssaiLicense}
                onChange={e => setCompanySettings({ ...companySettings, fssaiLicense: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white font-mono"
              />
            </div>
          </div>
        </div>

        {/* Shipping & Delivery Configuration */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/60 shadow-xs space-y-4">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-700 pb-3">
            <Truck className="w-4 h-4 text-[#E7180B]" /> Cold Chain Delivery & Distance Rates
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Delivery Charge per KM (₹)</label>
              <input
                type="number"
                value={10}
                readOnly
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-white font-bold"
              />
              <p className="text-[10px] text-slate-400 mt-1">Fixed distance rate: ₹10 per kilometer</p>
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Express 60-min Cold Slot (₹)</label>
              <input
                type="number"
                value={companySettings.deliveryFeeExpress}
                onChange={e => setCompanySettings({ ...companySettings, deliveryFeeExpress: Number(e.target.value) })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Free Delivery Min Order (₹)</label>
              <input
                type="number"
                value={companySettings.freeShippingThreshold}
                onChange={e => setCompanySettings({ ...companySettings, freeShippingThreshold: Number(e.target.value) })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center gap-1.5 px-6 py-3 rounded-xl bg-[#E7180B] hover:bg-[#C51105] text-white font-black text-xs shadow-md transition-colors disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Saving...' : 'Save System Settings'}</span>
          </button>
        </div>
      </form>

      <div className="bg-rose-50 dark:bg-rose-950/30 p-6 rounded-2xl border border-rose-200 dark:border-rose-900/60 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
        <div className="space-y-1">
          <h3 className="font-bold text-sm text-rose-800 dark:text-rose-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" /> Factory Database Restore
          </h3>
          <p className="text-rose-700/80 dark:text-rose-300/80">
            Reset products, categories, coupons, and demo orders back to the default seed state.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRestoreDatabase}
          disabled={isRestoring}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs shrink-0 transition-colors disabled:opacity-50 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{isRestoring ? 'Restoring...' : 'Restore Default Data'}</span>
        </button>
      </div>
    </div>
  );
};

import React from 'react';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useCustomer } from '@client/hooks/CustomerContext';
import { CustomerProductCard } from '@client/components/CustomerProductCard';

export const CustomerWishlistView: React.FC = () => {
  const { wishlist, setActiveTab, products } = useCustomer();

  const wishlistedProducts = (products || []).filter(p => wishlist.includes(p.id));

  return (
    <div className="space-y-6 pb-12 animate-fadeIn">
      <div className="bg-gradient-to-r from-[#15803D] via-[#166534] to-[#14532D] rounded-3xl p-6 sm:p-8 text-white shadow-xl">
        <span className="text-xs font-black uppercase text-emerald-100 tracking-wider">Your Favorites</span>
        <h1 className="text-2xl sm:text-3xl font-black">My Seafood Wishlist ({wishlistedProducts.length})</h1>
        <p className="text-xs text-slate-200 mt-1">Saved items ready for your next morning catch order.</p>
      </div>

      {wishlistedProducts.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-700 space-y-3">
          <Heart className="w-12 h-12 text-[#15803D] mx-auto" />
          <h3 className="font-extrabold text-slate-900 dark:text-white text-lg">Your Wishlist is Empty</h3>
          <p className="text-xs text-slate-400">Save items by clicking the heart icon on any product!</p>
          <button onClick={() => setActiveTab('shop')} className="px-5 py-2.5 rounded-xl bg-[#15803D] text-white text-xs font-bold shadow-md cursor-pointer">
            Explore Seafood Shop
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {wishlistedProducts.map(product => (
            <CustomerProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

import React from 'react';
import { useCustomer } from '@client/hooks/CustomerContext';

export const CustomerCategoriesView: React.FC = () => {
  const { setSelectedCategory, setActiveTab, categories, products } = useCustomer();

  const getProductCount = (catName: string) => {
    return (products || []).filter(p => p.category?.toLowerCase() === catName.toLowerCase()).length;
  };

  return (
    <div className="space-y-6 pb-12 animate-fadeIn">
      <div className="bg-gradient-to-r from-[#14532D] to-[#15803D] rounded-3xl p-6 sm:p-8 text-white shadow-xl">
        <span className="text-xs font-black uppercase text-emerald-200 tracking-wider">Explore By Type</span>
        <h1 className="text-2xl sm:text-3xl font-black">Seafood Categories</h1>
        <p className="text-xs text-slate-200 mt-1">Select a category to browse wild-caught ocean delicacies.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {categories.map(cat => (
          <div
            key={cat.id}
            onClick={() => {
              setSelectedCategory(cat.name);
              setActiveTab('shop');
            }}
            className="bg-white dark:bg-slate-800 rounded-3xl overflow-hidden border border-slate-200/80 dark:border-slate-700/80 hover:border-[#15803D] shadow-sm hover:shadow-xl transition-all duration-300 group cursor-pointer"
          >
            <div className="aspect-16/9 overflow-hidden bg-slate-100 dark:bg-slate-900 relative">
              <img src={cat.image} alt={cat.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              <span className="absolute top-3 right-3 px-3 py-1 rounded-xl bg-slate-900/80 backdrop-blur-md text-white font-extrabold text-xs">
                {getProductCount(cat.name)} Products
              </span>
            </div>
            <div className="p-5 space-y-1">
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white group-hover:text-[#15803D] transition-colors">{cat.name}</h3>
              <p className="text-xs text-slate-400">Subcategories: {cat.subCategories.join(', ')}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

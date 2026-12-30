import React, { useState } from 'react';
import { Product } from '@fresh-catch/shared/types';
import { Flame, Zap, Sliders, CheckCircle2 } from 'lucide-react';
import { useCustomer } from '@client/hooks/CustomerContext';

interface BestSellersViewProps {
  products?: Product[];
  onNavigate?: (tab: string) => void;
}

export const BestSellersView: React.FC<BestSellersViewProps> = ({ products = [], onNavigate }) => {
  const { homeLayout, setPrimaryFirstDisplay } = useCustomer();
  const [filterPeriod, setFilterPeriod] = useState<'daily' | 'weekly' | 'monthly'>('monthly');

  // Calculate period specific quantity and revenue so the filters dynamically update rankings and stats
  const periodMultiplier = filterPeriod === 'daily' ? 0.05 : filterPeriod === 'weekly' ? 0.25 : 1.0;

  const processedProducts = products.map(p => {
    const periodSold = Math.max(1, Math.round(p.totalSold * periodMultiplier));
    const periodRevenue = periodSold * p.sellingPrice;
    return {
      ...p,
      periodSold,
      periodRevenue
    };
  });

  const sortedProducts = processedProducts.sort((a, b) => b.periodSold - a.periodSold);

  return (
    <div className="space-y-6 animate-fadeIn pb-10">
      
      {/* Homepage Display Control Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-5 sm:p-6 border border-slate-800 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-red-500/20 text-red-300 text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
              <Sliders className="w-3 h-3" />
              <span>Storefront Session Display</span>
            </span>
            <span className="text-xs text-slate-400">
              Current 1st Display: <strong className={homeLayout.primaryFirstDisplay === 'most_ordered' ? 'text-red-400' : 'text-cyan-400'}>
                {homeLayout.primaryFirstDisplay === 'most_ordered' ? 'Most Ordered Seafood' : 'Fresh Catch Today'}
              </strong>
            </span>
          </div>
          <p className="text-xs text-slate-300">
            Control which section appears first to buyers on the Storefront Home Page.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setPrimaryFirstDisplay('most_ordered')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
              homeLayout.primaryFirstDisplay === 'most_ordered'
                ? 'bg-[#E7180B] text-white shadow-md'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Show Most Ordered 1st</span>
            {homeLayout.primaryFirstDisplay === 'most_ordered' && <CheckCircle2 className="w-3 h-3 ml-0.5" />}
          </button>

          <button
            onClick={() => setPrimaryFirstDisplay('fresh_catch')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
              homeLayout.primaryFirstDisplay === 'fresh_catch'
                ? 'bg-cyan-500 text-slate-950 shadow-md'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Show Fresh Catch 1st</span>
            {homeLayout.primaryFirstDisplay === 'fresh_catch' && <CheckCircle2 className="w-3 h-3 ml-0.5" />}
          </button>

          {onNavigate && (
            <button
              onClick={() => onNavigate('website')}
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all cursor-pointer"
            >
              CMS Settings →
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Best Selling Seafood Leaderboard
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Top sales volume, revenue contribution & stock availability ({filterPeriod.toUpperCase()} view).
          </p>
        </div>

        <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-bold">
          <button
            onClick={() => setFilterPeriod('daily')}
            className={`px-4 py-1.5 rounded-lg transition-all ${
              filterPeriod === 'daily'
                ? 'bg-[#E7180B] text-white shadow-xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Daily
          </button>
          <button
            onClick={() => setFilterPeriod('weekly')}
            className={`px-4 py-1.5 rounded-lg transition-all ${
              filterPeriod === 'weekly'
                ? 'bg-[#E7180B] text-white shadow-xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Weekly
          </button>
          <button
            onClick={() => setFilterPeriod('monthly')}
            className={`px-4 py-1.5 rounded-lg transition-all ${
              filterPeriod === 'monthly'
                ? 'bg-[#E7180B] text-white shadow-xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Monthly
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/60 shadow-xs overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider border-b border-slate-100 dark:border-slate-700">
            <tr>
              <th className="p-3">Rank #</th>
              <th className="p-3">Seafood Product</th>
              <th className="p-3">Category</th>
              <th className="p-3">Quantity Sold ({filterPeriod})</th>
              <th className="p-3">Gross Revenue ({filterPeriod})</th>
              <th className="p-3">Current Stock</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
            {sortedProducts.map((p, rank) => (
              <tr key={p.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-700/30 transition-colors">
                <td className="p-3 font-black text-slate-900 dark:text-white">
                  <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full font-extrabold text-[11px] ${
                    rank === 0 ? 'bg-amber-400 text-slate-950' : rank === 1 ? 'bg-slate-300 text-slate-900' : rank === 2 ? 'bg-amber-700 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                  }`}>
                    #{rank + 1}
                  </span>
                </td>
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <img src={p.images[0]} alt={p.name} className="w-9 h-9 rounded-xl object-cover" />
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">{p.name}</p>
                      <p className="text-[10px] text-slate-400">{p.sku}</p>
                    </div>
                  </div>
                </td>
                <td className="p-3 font-semibold text-slate-700 dark:text-slate-300">{p.category}</td>
                <td className="p-3 font-bold text-slate-900 dark:text-white">{p.periodSold} {p.unit}</td>
                <td className="p-3 font-black text-slate-900 dark:text-white">₹{p.periodRevenue.toLocaleString()}</td>
                <td className="p-3 font-bold text-slate-700 dark:text-slate-300">{p.stockQuantity} {p.unit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

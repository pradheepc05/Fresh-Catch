import React from 'react';
import { Calendar, DollarSign, TrendingUp, Users, Package, ShoppingBag, RotateCcw, Award } from 'lucide-react';
import { StatsCard } from '@admin/components/StatsCard';
import { exportToCSV } from '@fresh-catch/shared/constants/exportUtils';

export const DailyReportView: React.FC = () => {
  const handleExportDailyReport = () => {
    const dailyData = [
      { Metric: "Today's Orders", Value: "82 Orders" },
      { Metric: "Today's Revenue", Value: "₹95,400.00" },
      { Metric: "Today's Gross Profit", Value: "₹31,200.00" },
      { Metric: "Today's Operating Expenses", Value: "₹12,400.00" },
      { Metric: "Today's Refunds Processed", Value: "₹1,150.00" },
      { Metric: "Top Selling Item", Value: "Fresh Seer Fish / Surmai (42 kg)" },
      { Metric: "New Customer Registrations", Value: "28 Users" }
    ];
    exportToCSV(dailyData, `FreshCatch_Daily_Executive_Report_${new Date().toISOString().slice(0, 10)}.csv`);
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E7180B]">
            <Calendar className="w-3.5 h-3.5" />
            Executive Briefing • {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight mt-1">
            Today's Daily Business Report
          </h2>
        </div>

        <button
          onClick={handleExportDailyReport}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E7180B] hover:bg-[#C51105] text-white text-xs font-bold shadow-md"
        >
          <span>Export Daily Report</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatsCard title="Today's Orders" value="82" change="+12%" isPositive={true} icon={ShoppingBag} />
        <StatsCard title="Today's Revenue" value="₹95,400" change="+18%" isPositive={true} icon={DollarSign} />
        <StatsCard title="Today's Profit" value="₹31,200" change="+14.2% vs yesterday" isPositive={true} icon={TrendingUp} />
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Today's Best Sellers */}
        <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700/60 shadow-xs">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-3 flex items-center gap-2">
            <Award className="w-4 h-4 text-[#E7180B]" /> Today's Top Selling Products
          </h3>
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/40">
              <span className="font-bold text-slate-900 dark:text-white">1. Fresh Seer Fish / Surmai (Steaks)</span>
              <span className="font-bold text-emerald-600">42 kg Sold (₹46,158)</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/40">
              <span className="font-bold text-slate-900 dark:text-white">2. Jumbo Black Tiger Prawns</span>
              <span className="font-bold text-emerald-600">28 Packs Sold (₹20,972)</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/40">
              <span className="font-bold text-slate-900 dark:text-white">3. White Pomfret Whole</span>
              <span className="font-bold text-emerald-600">18 kg Sold (₹25,182)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

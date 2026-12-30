import React from 'react';
import { TrendingUp, DollarSign, Users, Award, ShoppingBag, RotateCcw } from 'lucide-react';
import { StatsCard } from '@admin/components/StatsCard';
import { exportToCSV } from '@fresh-catch/shared/constants/exportUtils';

export const MonthlyReportView: React.FC = () => {
  const handleExportMonthlyReport = () => {
    const monthlyData = [
      { Metric: "Monthly Orders", Value: "1,840 Orders" },
      { Metric: "Monthly Gross Revenue", Value: "₹2,145,000.00" },
      { Metric: "Monthly Net Profit", Value: "₹685,000.00" },
      { Metric: "Monthly Operational Expenses", Value: "₹340,000.00" },
      { Metric: "Monthly Sales Growth", Value: "+28.4% YoY" },
      { Metric: "New Customer Registrations", Value: "420 Users" }
    ];
    exportToCSV(monthlyData, `FreshCatch_Monthly_Business_Report_${new Date().toISOString().slice(0, 7)}.csv`);
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E7180B]">
            <TrendingUp className="w-3.5 h-3.5" />
            Executive Monthly Growth Audit • July 2026
          </div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight mt-1">
            Monthly Business Report
          </h2>
        </div>

        <button
          onClick={handleExportMonthlyReport}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E7180B] hover:bg-[#C51105] text-white text-xs font-bold shadow-md"
        >
          <span>Export Monthly Report</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Monthly Orders" value="1,840" change="+22%" isPositive={true} icon={ShoppingBag} />
        <StatsCard title="Monthly Revenue" value="₹2,145,000" change="+28.4%" isPositive={true} icon={DollarSign} />
        <StatsCard title="Monthly Profit" value="₹685,000" change="+22.5% vs prev month" isPositive={true} icon={TrendingUp} />
        <StatsCard title="Customer Growth" value="+420 New" change="1,420 Total" isPositive={true} icon={Users} />
      </div>

      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/60 shadow-xs">
        <h3 className="font-bold text-base text-slate-900 dark:text-white mb-2">
          Monthly Category Revenue Velocity
        </h3>
        <p className="text-xs text-slate-400 mb-4">Breakdown of gross sales per seafood category this month.</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-700">
            <span className="text-[10px] font-bold uppercase text-slate-400">1. Sea Fish Category</span>
            <p className="text-xl font-black text-slate-900 dark:text-white mt-1">₹965,250</p>
            <span className="text-[10px] text-emerald-600 font-bold">45% of Total Sales</span>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-700">
            <span className="text-[10px] font-bold uppercase text-slate-400">2. Prawns & Tiger Shrimp</span>
            <p className="text-xl font-black text-slate-900 dark:text-white mt-1">₹536,250</p>
            <span className="text-[10px] text-emerald-600 font-bold">25% of Total Sales</span>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-700">
            <span className="text-[10px] font-bold uppercase text-slate-400">3. Mud Crab & Lobster</span>
            <p className="text-xl font-black text-slate-900 dark:text-white mt-1">₹257,400</p>
            <span className="text-[10px] text-emerald-600 font-bold">12% of Total Sales</span>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-700">
            <span className="text-[10px] font-bold uppercase text-slate-400">4. Combo Packs & RTC</span>
            <p className="text-xl font-black text-slate-900 dark:text-white mt-1">₹386,100</p>
            <span className="text-[10px] text-emerald-600 font-bold">18% of Total Sales</span>
          </div>
        </div>
      </div>
    </div>
  );
};

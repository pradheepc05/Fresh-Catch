import React from 'react';
import { CalendarRange, DollarSign, TrendingUp, ShoppingBag, Award, BarChart3 } from 'lucide-react';
import { StatsCard } from '@admin/components/StatsCard';
import { exportToCSV } from '@fresh-catch/shared/constants/exportUtils';

export const WeeklyReportView: React.FC = () => {
  const handleExportWeeklyReport = () => {
    const weeklyData = [
      { Metric: "Weekly Total Orders", Value: "413 Orders" },
      { Metric: "Weekly Gross Revenue", Value: "₹482,700.00" },
      { Metric: "Weekly Net Profit", Value: "₹156,400.00" },
      { Metric: "Weekly Operational Expenses", Value: "₹72,500.00" },
      { Metric: "Weekly Growth Rate", Value: "+18.6% vs previous week" },
      { Metric: "New Customer Registrations", Value: "94 Users" },
      { Metric: "Top Performing Day", Value: "Saturday (₹89,500)" }
    ];
    exportToCSV(weeklyData, `FreshCatch_Weekly_Business_Report_${new Date().toISOString().slice(0, 10)}.csv`);
  };

  const weeklyDaysData = [
    { day: "Monday", date: "Jul 27, 2026", orders: 50, revenue: 58200, profit: 18800, topProduct: "Fresh Seer Fish / Surmai" },
    { day: "Tuesday", date: "Jul 28, 2026", orders: 53, revenue: 62400, profit: 20100, topProduct: "Jumbo Black Tiger Prawns" },
    { day: "Wednesday", date: "Jul 29, 2026", orders: 58, revenue: 68900, profit: 22400, topProduct: "White Pomfret Whole" },
    { day: "Thursday", date: "Jul 30, 2026", orders: 55, revenue: 64100, profit: 20800, topProduct: "Fresh Seer Fish / Surmai" },
    { day: "Friday", date: "Jul 31, 2026", orders: 63, revenue: 74200, profit: 24100, topProduct: "Live Mud Crab / Sea Crab" },
    { day: "Saturday", date: "Aug 01, 2026", orders: 76, revenue: 89500, profit: 28900, topProduct: "Weekend Special Seafood Platter" },
    { day: "Sunday", date: "Aug 02, 2026", orders: 58, revenue: 65400, profit: 21300, topProduct: "Jumbo Black Tiger Prawns" }
  ];

  return (
    <div className="space-y-6 animate-fadeIn pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E7180B]">
            <CalendarRange className="w-3.5 h-3.5" />
            Executive Weekly Performance Briefing • Current Week
          </div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight mt-1">
            Weekly Business Report
          </h2>
        </div>

        <button
          onClick={handleExportWeeklyReport}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E7180B] hover:bg-[#C51105] text-white text-xs font-bold shadow-md transition-colors"
        >
          <span>Export Weekly Report</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Weekly Orders" value="413" change="+15.4%" isPositive={true} icon={ShoppingBag} />
        <StatsCard title="Weekly Revenue" value="₹482,700" change="+18.6%" isPositive={true} icon={DollarSign} />
        <StatsCard title="Weekly Profit" value="₹156,400" change="+21.2% vs last week" isPositive={true} icon={TrendingUp} />
        <StatsCard title="Avg Order Value" value="₹1,168" change="+2.8%" isPositive={true} icon={BarChart3} />
      </div>

      {/* Day by Day Breakdown */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/60 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Daily Breakdown (Monday – Sunday)
            </h3>
            <p className="text-xs text-slate-400">Order volumes, revenue performance, and daily top sellers.</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900/60 font-bold text-slate-500 dark:text-slate-400 uppercase border-b border-slate-100 dark:border-slate-700">
              <tr>
                <th className="p-3">Day / Date</th>
                <th className="p-3">Total Orders</th>
                <th className="p-3">Gross Revenue</th>
                <th className="p-3">Net Profit</th>
                <th className="p-3">Top Product Demand</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
              {weeklyDaysData.map((row, i) => (
                <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                  <td className="p-3">
                    <p className="font-bold text-slate-900 dark:text-white">{row.day}</p>
                    <p className="text-[10px] text-slate-400">{row.date}</p>
                  </td>
                  <td className="p-3 font-semibold text-slate-700 dark:text-slate-200">{row.orders} Orders</td>
                  <td className="p-3 font-bold text-slate-900 dark:text-white">₹{row.revenue.toLocaleString()}</td>
                  <td className="p-3 font-black text-emerald-600">₹{row.profit.toLocaleString()}</td>
                  <td className="p-3 font-medium text-slate-700 dark:text-slate-300">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-900/80 font-bold text-[11px]">
                      <Award className="w-3 h-3 text-[#E7180B]" />
                      {row.topProduct}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

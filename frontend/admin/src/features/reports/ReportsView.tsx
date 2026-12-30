import React, { useState, useEffect } from 'react';
import { BarChart3, Download, Calendar, DollarSign, FileSpreadsheet } from 'lucide-react';
import { exportToCSV, exportToExcel } from '@fresh-catch/shared/constants/exportUtils';
import { ANALYTICS_DAILY_SALES } from '@fresh-catch/shared/constants/mockData';
import { apiService } from '@fresh-catch/api-client/apiService';

export const ReportsView: React.FC = () => {
  const [reportType, setReportType] = useState<'daily' | 'weekly' | 'monthly' | 'gst' | 'inventory'>('daily');
  const [salesRows, setSalesRows] = useState<any[]>(ANALYTICS_DAILY_SALES);
  const [inventoryBatches, setInventoryBatches] = useState<any[]>([]);

  useEffect(() => {
    apiService
      .getSalesReport()
      .then((res) => {
        if (Array.isArray(res.rows) && res.rows.length > 0) setSalesRows(res.rows);
      })
      .catch(() => {});
    apiService
      .getInventoryReport()
      .then((res) => {
        if (Array.isArray(res.batches)) setInventoryBatches(res.batches);
      })
      .catch(() => {});
  }, []);

  const activeRows = reportType === 'inventory' ? inventoryBatches : salesRows;

  const handleExportCSV = () => {
    exportToCSV(activeRows, `FreshCatch_${reportType}_Report.csv`);
  };

  const handleExportExcel = () => {
    exportToExcel(activeRows, `FreshCatch_${reportType}_Report.xlsx`);
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Financial & Operations Audit Reports
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Export Profit & Loss ledgers, delivery fees, and Harbour purchasing analytics in Excel/CSV/PDF.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 text-xs font-bold"
          >
            <Download className="w-3.5 h-3.5 text-[#E7180B]" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Export Excel (.xlsx)</span>
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-slate-200 dark:border-slate-700 text-xs font-bold">
        <button
          onClick={() => setReportType('daily')}
          className={`px-4 py-2 rounded-xl transition-colors ${reportType === 'daily' ? 'bg-[#E7180B] text-white' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
        >
          Daily Orders & Revenue
        </button>
        <button
          onClick={() => setReportType('weekly')}
          className={`px-4 py-2 rounded-xl transition-colors ${reportType === 'weekly' ? 'bg-[#E7180B] text-white' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
        >
          Weekly P&L Statement
        </button>
        <button
          onClick={() => setReportType('monthly')}
          className={`px-4 py-2 rounded-xl transition-colors ${reportType === 'monthly' ? 'bg-[#E7180B] text-white' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
        >
          Monthly Revenue & Growth
        </button>
        <button
          onClick={() => setReportType('gst')}
          className={`px-4 py-2 rounded-xl transition-colors ${reportType === 'gst' ? 'bg-[#E7180B] text-white' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
        >
          Delivery Fee Breakdown (₹10/km)
        </button>
        <button
          onClick={() => setReportType('inventory')}
          className={`px-4 py-2 rounded-xl transition-colors ${reportType === 'inventory' ? 'bg-[#E7180B] text-white' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
        >
          Stock & Expiry Report
        </button>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/60 p-6 shadow-xs">
        <h3 className="font-bold text-base text-slate-900 dark:text-white mb-2 uppercase tracking-wide">
          {reportType.toUpperCase()} Financial Audit Ledger
        </h3>
        <p className="text-xs text-slate-400 mb-4">Certified for Internal Executive Audits & Delivery Logistics.</p>

        <div className="overflow-x-auto">
          {reportType === 'inventory' ? (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900/60 font-bold text-slate-500 dark:text-slate-400 uppercase border-b border-slate-100 dark:border-slate-700">
                <tr>
                  <th className="p-3">Product</th>
                  <th className="p-3">Batch</th>
                  <th className="p-3">Available</th>
                  <th className="p-3">Valuation</th>
                  <th className="p-3">Freshness</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                {inventoryBatches.map((row, i) => (
                  <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-700/30">
                    <td className="p-3 font-bold text-slate-900 dark:text-white">{row.productName}</td>
                    <td className="p-3 font-mono text-slate-500">{row.batchNumber}</td>
                    <td className="p-3 font-semibold">{row.availableStock}</td>
                    <td className="p-3 font-bold text-emerald-600">₹{Number(row.valuation || 0).toLocaleString()}</td>
                    <td className="p-3 font-bold text-slate-600 dark:text-slate-300">{row.freshnessLevel}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900/60 font-bold text-slate-500 dark:text-slate-400 uppercase border-b border-slate-100 dark:border-slate-700">
                <tr>
                  <th className="p-3">Period / Date</th>
                  <th className="p-3">Gross Sales</th>
                  <th className="p-3">Total Orders</th>
                  <th className="p-3">Delivery Collected (₹10/km)</th>
                  <th className="p-3">Net Profit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                {salesRows.map((row, i) => (
                  <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-700/30">
                    <td className="p-3 font-bold text-slate-900 dark:text-white">{row.date}</td>
                    <td className="p-3 font-bold text-slate-900 dark:text-white">₹{Number(row.revenue || 0).toLocaleString()}</td>
                    <td className="p-3 font-semibold">{row.orders} Orders</td>
                    <td className="p-3 font-mono font-bold text-[#E7180B]">₹{Number(row.deliveryFees ?? row.orders * 50).toLocaleString()}</td>
                    <td className="p-3 font-black text-emerald-600">₹{Number(row.profit || 0).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

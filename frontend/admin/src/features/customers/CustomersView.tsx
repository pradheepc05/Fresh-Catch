import React, { useState } from 'react';
import { Search, UserCheck, UserX, Award, DollarSign, Download, Plus } from 'lucide-react';
import { Customer } from '@fresh-catch/shared/types';
import { Badge } from '@admin/components/Badge';
import { exportToCSV } from '@fresh-catch/shared/constants/exportUtils';
import { useNotifications } from '@client/hooks/NotificationContext';

interface CustomersViewProps {
  customers: Customer[];
  onToggleBlock: (id: string) => void;
}

export const CustomersView: React.FC<CustomersViewProps> = ({
  customers,
  onToggleBlock
}) => {
  const { addToast } = useNotifications();
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone.includes(searchTerm)
  );

  const handleExportCSV = () => {
    const data = filtered.map(c => ({
      ID: c.id,
      Name: c.name,
      Email: c.email,
      Phone: c.phone,
      TotalOrders: c.totalOrders,
      TotalSpent: c.totalSpent,
      RewardPoints: c.rewardPoints,
      Status: c.status,
      JoinedDate: c.joinedDate
    }));
    exportToCSV(data, 'FreshCatch_Customers_List.csv');
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Customer Relationship Management (CRM)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Track customer order history, reward points, VIP badges, and account status.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors"
        >
          <Download className="w-4 h-4 text-[#E7180B]" />
          <span>Export Customers CSV</span>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700/60 shadow-xs flex items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search by name, email, phone..."
            className="w-full pl-9 pr-4 py-1.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none"
          />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/60 shadow-xs overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider border-b border-slate-100 dark:border-slate-700">
            <tr>
              <th className="p-3">Customer</th>
              <th className="p-3">Contact</th>
              <th className="p-3">Orders</th>
              <th className="p-3">Total Spend</th>
              <th className="p-3">Reward Points</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
            {filtered.map(cust => (
              <tr key={cust.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-700/30 transition-colors">
                <td className="p-3">
                  <p className="font-bold text-slate-900 dark:text-white">{cust.name}</p>
                  <p className="text-[10px] text-slate-400">Joined {cust.joinedDate}</p>
                </td>
                <td className="p-3">
                  <p className="font-medium text-slate-700 dark:text-slate-300">{cust.email}</p>
                  <p className="text-[10px] text-slate-400">{cust.phone}</p>
                </td>
                <td className="p-3 font-bold text-slate-900 dark:text-white">
                  {cust.totalOrders} orders
                </td>
                <td className="p-3 font-black text-slate-900 dark:text-white">
                  ₹{cust.totalSpent.toLocaleString()}
                </td>
                <td className="p-3 font-bold text-amber-600 flex items-center gap-1">
                  <Award className="w-3.5 h-3.5" />
                  {cust.rewardPoints} Pts
                </td>
                <td className="p-3">
                  <Badge label={cust.status} variant={cust.status === 'VIP' ? 'vip' : cust.status === 'Blocked' ? 'blocked' : 'active'} />
                </td>
                <td className="p-3 text-right">
                  <button
                    onClick={() => {
                      onToggleBlock(cust.id);
                      addToast(`Toggled status for ${cust.name}`, 'info');
                    }}
                    className={`px-3 py-1 rounded-xl font-bold text-[11px] ${
                      cust.status === 'Blocked'
                        ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                        : 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {cust.status === 'Blocked' ? 'Unblock' : 'Block User'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

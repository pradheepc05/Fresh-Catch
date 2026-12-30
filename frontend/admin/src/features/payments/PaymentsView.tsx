import React from 'react';
import { CreditCard, CheckCircle2, XCircle, RotateCcw, Clock, DollarSign } from 'lucide-react';
import { PAYMENT_METHOD_STATS } from '@fresh-catch/shared/constants/mockData';
import { Badge } from '@admin/components/Badge';

export const PaymentsView: React.FC = () => {
  const sampleTransactions = [
    { id: "TXN-8801", orderId: "#7B-9001", customer: "Vikramaditya Verma", method: "Razorpay", amount: 2944.35, status: "Success", time: "15 mins ago" },
    { id: "TXN-8802", orderId: "#7B-9002", customer: "Priya Sundaram", method: "UPI (GPay)", amount: 1368.95, status: "Success", time: "3 hours ago" },
    { id: "TXN-8803", orderId: "#7B-9003", customer: "Dr. K. R. Nambiar", method: "Cash on Delivery", amount: 2728.95, status: "Pending", time: "10 mins ago" },
    { id: "TXN-8804", orderId: "#7B-8998", customer: "Aakash Mehta", method: "Stripe", amount: 1850.00, status: "Refunded", time: "1 day ago" },
    { id: "TXN-8805", orderId: "#7B-8995", customer: "Deepak Patel", method: "Razorpay", amount: 450.00, status: "Failed", time: "1 day ago" }
  ];

  return (
    <div className="space-y-6 animate-fadeIn pb-10">
      <div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          Payment Gateways & Transaction Ledger
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Integrated settlement tracking for Razorpay, Stripe, UPI (GPay/PhonePe) & Cash on Delivery.
        </p>
      </div>

      {/* Gateway Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {PAYMENT_METHOD_STATS.map(p => (
          <div key={p.name} className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700/60 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{p.name}</span>
              <CreditCard className="w-5 h-5 text-[#E7180B]" />
            </div>
            <p className="text-2xl font-black text-slate-900 dark:text-white mt-2">₹{p.amount.toLocaleString()}</p>
            <p className="text-xs text-slate-500 mt-1">{p.count} successful transactions</p>
          </div>
        ))}
      </div>

      {/* Live Transaction Ledger */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/60 shadow-xs overflow-x-auto">
        <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">Recent Payment Audit Trail</h3>
          <span className="text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-2.5 py-1 rounded-full">
            Settlement Status: 99.4% Success
          </span>
        </div>

        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider border-b border-slate-100 dark:border-slate-700">
            <tr>
              <th className="p-3">Txn ID</th>
              <th className="p-3">Order Number</th>
              <th className="p-3">Customer</th>
              <th className="p-3">Method</th>
              <th className="p-3">Amount</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
            {sampleTransactions.map(tx => (
              <tr key={tx.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-700/30 transition-colors">
                <td className="p-3 font-mono font-bold text-slate-900 dark:text-white">{tx.id}</td>
                <td className="p-3 font-mono font-bold text-[#E7180B]">{tx.orderId}</td>
                <td className="p-3 font-bold text-slate-900 dark:text-white">{tx.customer}</td>
                <td className="p-3 font-medium text-slate-700 dark:text-slate-300">{tx.method}</td>
                <td className="p-3 font-black text-slate-900 dark:text-white">₹{tx.amount.toFixed(2)}</td>
                <td className="p-3">
                  <Badge label={tx.status} variant={tx.status === 'Success' ? 'paid' : tx.status === 'Refunded' ? 'refunded' : tx.status === 'Failed' ? 'failed' : 'pending'} />
                </td>
                <td className="p-3 text-right text-slate-400 font-medium">{tx.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

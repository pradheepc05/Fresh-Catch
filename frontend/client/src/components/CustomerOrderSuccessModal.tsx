import React from 'react';
import { 
  CheckCircle2, 
  Package, 
  Truck, 
  Clock, 
  Download, 
  ArrowRight, 
  Sparkles,
  MapPin
} from 'lucide-react';
import { Order } from '@fresh-catch/shared/types';
import { useCustomer } from '@client/hooks/CustomerContext';

interface OrderSuccessModalProps {
  order: Order | null;
  onClose: () => void;
}

export const CustomerOrderSuccessModal: React.FC<OrderSuccessModalProps> = ({ order, onClose }) => {
  const { setActiveTab } = useCustomer();

  if (!order) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-slate-800 rounded-3xl max-w-lg w-full p-8 shadow-2xl border border-slate-200 dark:border-slate-700 text-center space-y-6 relative animate-slideUp">
        
        {/* Animated Success Badge */}
        <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 rounded-full flex items-center justify-center mx-auto ring-8 ring-emerald-50 dark:ring-emerald-950/30">
          <CheckCircle2 className="w-10 h-10 animate-bounce" />
        </div>

        <div>
          <span className="px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[11px] font-black uppercase tracking-wider inline-flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Order Confirmed</span>
          </span>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white mt-2">Order #{order.orderNumber}</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Thank you, <strong>{order.customerName}</strong>! Your fresh seafood order has been sent directly to Parangipettai harbour cold storage.
          </p>
        </div>

        {/* Order Details Grid */}
        <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 text-xs text-left space-y-2">
          <div className="flex justify-between border-b border-slate-200/60 dark:border-slate-800 pb-2">
            <span className="text-slate-400">Total Amount:</span>
            <strong className="text-[#15803D] text-sm">₹{order.grandTotal.toLocaleString('en-IN')}</strong>
          </div>
          <div className="flex justify-between border-b border-slate-200/60 dark:border-slate-800 pb-2">
            <span className="text-slate-400">Payment Status:</span>
            <strong className="text-emerald-600 dark:text-emerald-400">{order.paymentMethod} ({order.paymentStatus})</strong>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Delivery Address:</span>
            <span className="text-slate-800 dark:text-slate-200 font-bold max-w-[200px] truncate">{order.shippingAddress}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={() => {
              onClose();
              setActiveTab('orders');
            }}
            className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-[#15803D] text-white text-xs font-black shadow-lg shadow-[#15803D]/20 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Truck className="w-4 h-4" />
            <span>Track Order Live</span>
          </button>

          <button
            onClick={() => {
              onClose();
              setActiveTab('home');
            }}
            className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold hover:bg-slate-200 cursor-pointer"
          >
            Return to Store
          </button>
        </div>

      </div>
    </div>
  );
};

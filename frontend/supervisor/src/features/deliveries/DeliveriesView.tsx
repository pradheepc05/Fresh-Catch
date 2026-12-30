import React from 'react';
import { Truck, MapPin, CheckCircle2, Clock } from 'lucide-react';
import type { Order, DeliveryStatus } from '@fresh-catch/shared/types';

interface DeliveriesViewProps {
  orders: Order[];
  onUpdateStatus: (orderId: string, status: DeliveryStatus, staff?: string) => void;
}

export const DeliveriesView: React.FC<DeliveriesViewProps> = ({ orders, onUpdateStatus }) => {
  const activeDeliveries = orders.filter(
    (o) => !['Cancelled', 'Returned'].includes(o.deliveryStatus),
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          Harbour Dispatch & Deliveries
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Assign riders and advance live cold-chain order deliveries.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {activeDeliveries.map((order) => (
          <div
            key={order.id}
            className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-black text-sm text-slate-900 dark:text-white">
                <Truck className="w-4 h-4 text-[#0097A7]" />
                <span>#{order.orderNumber}</span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-300">
                {order.deliveryStatus}
              </span>
            </div>

            <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
              <p className="font-bold">{order.customerName}</p>
              <p className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{order.shippingAddress}</span>
              </p>
              <p className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>Rider: {order.assignedStaff || 'Unassigned'}</span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-700">
              <button
                onClick={() => onUpdateStatus(order.id, 'Packed', order.assignedStaff || 'Arun (Harbour Rider)')}
                className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer"
              >
                Mark Packed
              </button>
              <button
                onClick={() => onUpdateStatus(order.id, 'Ready to Ship', order.assignedStaff || 'Arun (Harbour Rider)')}
                className="px-2.5 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 text-xs font-bold transition-colors cursor-pointer"
              >
                Ready
              </button>
              <button
                onClick={() => onUpdateStatus(order.id, 'Shipped', order.assignedStaff || 'Arun (Harbour Rider)')}
                className="flex-1 px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-300 text-xs font-bold transition-colors cursor-pointer"
              >
                Mark Shipped
              </button>
              <button
                onClick={() => onUpdateStatus(order.id, 'Delivered', order.assignedStaff)}
                className="flex-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Delivered</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

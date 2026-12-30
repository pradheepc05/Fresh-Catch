import React, { useState } from 'react';
import { 
  Truck, 
  CheckCircle2, 
  Clock, 
  PackageCheck, 
  PhoneCall, 
  MapPin, 
  Download, 
  Snowflake, 
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { useCustomer } from '@client/hooks/CustomerContext';

export const CustomerOrderTrackingView: React.FC = () => {
  const { customerOrders } = useCustomer();
  const [selectedOrderId, setSelectedOrderId] = useState<string>(customerOrders[0]?.id || '');

  const activeOrder = customerOrders.find(o => o.id === selectedOrderId) || customerOrders[0];

  const timelineSteps = [
    { label: 'Order Confirmed', time: '05:30 AM', desc: 'Received & routed to Parangipettai Harbour Team', done: true },
    { label: 'Quality Inspection', time: '06:00 AM', desc: 'Tested 0% formalin & checked freshness', done: true },
    { label: 'Cleaned & Ice Packed', time: '06:30 AM', desc: 'Custom cut & sealed in insulated gel box', done: activeOrder?.deliveryStatus !== 'New' },
    { label: 'Shipped via Rider', time: '07:15 AM', desc: 'Rider Ramesh picked up cold storage container', done: ['Shipped', 'Delivered'].includes(activeOrder?.deliveryStatus || '') },
    { label: 'Delivered Fresh', time: 'Estimated 08:30 AM', desc: 'Handed over at your doorstep', done: activeOrder?.deliveryStatus === 'Delivered' }
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12 animate-fadeIn">
      
      <div className="bg-gradient-to-r from-[#14532D] to-[#15803D] rounded-3xl p-6 sm:p-8 text-white shadow-xl">
        <span className="text-xs font-black uppercase text-emerald-200 tracking-wider">Live Cold-Chain Dispatch</span>
        <h1 className="text-2xl sm:text-3xl font-black">Track Seafood Order</h1>
        <p className="text-xs text-slate-200 mt-1">Real-time status updates from harbour temperature sensors & delivery riders.</p>
      </div>

      {customerOrders.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 p-12 rounded-3xl text-center border border-slate-200/80 dark:border-slate-700/80">
          <Truck className="w-12 h-12 text-[#15803D] mx-auto mb-3" />
          <h3 className="font-extrabold text-[#15803D] text-lg">No Active Orders</h3>
          <p className="text-xs text-slate-400">Place an order to view live harbour tracking!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Recent Orders List */}
          <div className="space-y-3 bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-700/80 h-fit">
            <h3 className="font-extrabold text-sm text-slate-900 dark:text-white pb-2 border-b border-slate-100 dark:border-slate-700">
              Your Orders ({customerOrders.length})
            </h3>
            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {customerOrders.map(o => (
                <button
                  key={o.id}
                  onClick={() => setSelectedOrderId(o.id)}
                  className={`w-full p-3 rounded-2xl text-left transition-all border cursor-pointer ${
                    activeOrder?.id === o.id
                      ? 'bg-[#15803D]/10 border-[#15803D] text-[#15803D]'
                      : 'border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex justify-between items-center text-xs font-black">
                    <span>#{o.orderNumber}</span>
                    <span>₹{o.grandTotal}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">{o.createdAt.split('T')[0]} • {o.items.length} items</p>
                </button>
              ))}
            </div>
          </div>

          {/* Active Order Live Tracker */}
          {activeOrder && (
            <div className="lg:col-span-2 space-y-6">
              
              <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-700/80 space-y-6 shadow-sm">
                
                {/* Active Order Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-700 pb-4">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-[#15803D]">Order Tracking</span>
                    <h2 className="text-xl font-black text-slate-900 dark:text-white">#{activeOrder.orderNumber}</h2>
                    <p className="text-xs text-slate-400 mt-0.5">Delivering to: {activeOrder.shippingAddress}</p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-black uppercase tracking-wider self-start sm:self-auto">
                    {activeOrder.deliveryStatus}
                  </span>
                </div>

                {/* Vertical Timeline */}
                <div className="space-y-6 relative pl-6 before:content-[''] before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-700">
                  {timelineSteps.map((step, idx) => (
                    <div key={idx} className="relative space-y-0.5">
                      <div className={`absolute -left-6 top-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black ${
                        step.done ? 'bg-emerald-500 text-white' : 'bg-slate-300 dark:bg-slate-700 text-slate-500'
                      }`}>
                        {step.done ? '✓' : idx + 1}
                      </div>
                      <div className="flex items-center justify-between">
                        <h4 className={`font-bold text-xs ${step.done ? 'text-slate-900 dark:text-white' : 'text-slate-400'}`}>{step.label}</h4>
                        <span className="text-[10px] font-mono text-slate-400">{step.time}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">{step.desc}</p>
                    </div>
                  ))}
                </div>

                {/* Driver Contact Box */}
                <div className="bg-emerald-50 dark:bg-emerald-950/40 p-4 rounded-2xl border border-emerald-200 dark:border-emerald-800 flex items-center justify-between gap-4 text-xs text-emerald-950 dark:text-emerald-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#15803D] text-white flex items-center justify-center font-black">
                      R
                    </div>
                    <div>
                      <h5 className="font-extrabold">Delivery Executive: Ramesh (Parangipettai Express)</h5>
                      <p className="text-[10px] text-emerald-800 dark:text-emerald-300">Cold Chain Box Temp: 2.4°C • On Time</p>
                    </div>
                  </div>
                  <a 
                    href="tel:+919840177777"
                    className="px-3 py-1.5 rounded-xl bg-[#15803D] text-white font-bold flex items-center gap-1 shrink-0"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>Call Rider</span>
                  </a>
                </div>

              </div>

            </div>
          )}

        </div>
      )}
    </div>
  );
};

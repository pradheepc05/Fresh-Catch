import React, { useState } from 'react';
import { 
  ShoppingBag, 
  Printer, 
  Download, 
  Search, 
  Filter, 
  UserCheck, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Truck, 
  Eye, 
  FileText 
} from 'lucide-react';
import { Order, DeliveryStatus } from '@fresh-catch/shared/types';
import { Badge } from '@admin/components/Badge';
import { Modal } from '@admin/components/Modal';
import { generateOrderInvoicePDF, exportToCSV } from '@fresh-catch/shared/constants/exportUtils';
import { useNotifications } from '@client/hooks/NotificationContext';

interface OrdersViewProps {
  orders: Order[];
  onUpdateOrderStatus: (orderId: string, status: DeliveryStatus, assignedStaff?: string) => void;
}

export const OrdersView: React.FC<OrdersViewProps> = ({
  orders,
  onUpdateOrderStatus
}) => {
  const { addToast } = useNotifications();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('All');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [assignedStaffInput, setAssignedStaffInput] = useState('Arun (Express Dispatch)');

  const statusOptions: DeliveryStatus[] = [
    'New',
    'Confirmed',
    'Preparing',
    'Packed',
    'Ready to Ship',
    'Shipped',
    'Delivered',
    'Cancelled',
    'Returned',
    'Refunded'
  ];

  const filteredOrders = orders.filter(o => {
    const matchesSearch = o.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          o.customerPhone.includes(searchTerm);
    const matchesStatus = selectedStatusFilter === 'All' || o.deliveryStatus === selectedStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleOpenDetails = (o: Order) => {
    setSelectedOrder(o);
    setIsInvoiceModalOpen(true);
  };

  const handleQuickStatusUpdate = (orderId: string, newStatus: DeliveryStatus) => {
    onUpdateOrderStatus(orderId, newStatus, assignedStaffInput);
    addToast(`Order ${orderId} status updated to ${newStatus}`, 'success');
  };

  const handleDownloadPDF = (o: Order) => {
    generateOrderInvoicePDF(o);
    addToast(`Generated Invoice PDF for ${o.orderNumber}`, 'info');
  };

  const handlePrintThermalInvoice = () => {
    window.print();
  };

  const handleExportOrdersCSV = () => {
    const exportData = filteredOrders.map(o => ({
      OrderNumber: o.orderNumber,
      Customer: o.customerName,
      Phone: o.customerPhone,
      Address: o.shippingAddress,
      GrandTotal: o.grandTotal,
      PaymentMethod: o.paymentMethod,
      PaymentStatus: o.paymentStatus,
      DeliveryStatus: o.deliveryStatus,
      Date: new Date(o.createdAt).toLocaleString()
    }));
    exportToCSV(exportData, 'FreshCatch_Orders_Log.csv');
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Order Fulfillment Hub
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Process, pack, assign riders, and generate thermal tax invoices for customer orders.
          </p>
        </div>

        <button
          onClick={handleExportOrdersCSV}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors"
        >
          <Download className="w-4 h-4 text-[#E7180B]" />
          <span>Export Orders CSV</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700/60 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search Order #, Customer, Phone..."
            className="w-full pl-9 pr-4 py-1.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#E7180B]/50"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto scrollbar-none">
          <span className="text-xs font-bold text-slate-400 flex items-center gap-1 whitespace-nowrap">
            <Filter className="w-3.5 h-3.5" /> Status:
          </span>
          <select
            value={selectedStatusFilter}
            onChange={(e) => setSelectedStatusFilter(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none font-medium"
          >
            <option value="All">All Statuses ({orders.length})</option>
            {statusOptions.map(st => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/60 shadow-xs overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider border-b border-slate-100 dark:border-slate-700">
            <tr>
              <th className="p-3">Order ID</th>
              <th className="p-3">Customer Info</th>
              <th className="p-3">Seafood Items</th>
              <th className="p-3">Grand Total</th>
              <th className="p-3">Payment</th>
              <th className="p-3">Fulfillment Status</th>
              <th className="p-3">Rider / Staff</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
            {filteredOrders.map(order => (
              <tr key={order.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-700/30 transition-colors">
                <td className="p-3">
                  <span className="font-mono font-black text-slate-900 dark:text-white text-sm">{order.orderNumber}</span>
                  <p className="text-[10px] text-slate-400">{new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                </td>
                <td className="p-3">
                  <p className="font-bold text-slate-900 dark:text-white">{order.customerName}</p>
                  <p className="text-[10px] text-slate-400">{order.customerPhone}</p>
                </td>
                <td className="p-3">
                  <div className="flex items-center gap-1.5">
                    {order.items.map((item, i) => (
                      <span key={i} className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-[10px] font-semibold text-slate-700 dark:text-slate-200">
                        {item.quantity}x {item.name.substring(0, 18)}...
                      </span>
                    ))}
                  </div>
                </td>
                <td className="p-3 font-black text-slate-900 dark:text-white">
                  ₹{order.grandTotal.toFixed(2)}
                </td>
                <td className="p-3">
                  <Badge label={order.paymentStatus} variant={order.paymentStatus} />
                  <p className="text-[10px] text-slate-400 mt-0.5">{order.paymentMethod}</p>
                </td>
                <td className="p-3">
                  <select
                    value={order.deliveryStatus}
                    onChange={(e) => handleQuickStatusUpdate(order.id, e.target.value as DeliveryStatus)}
                    className="px-2 py-1 text-[11px] font-bold rounded-lg bg-slate-100 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white focus:outline-none"
                  >
                    {statusOptions.map(st => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </td>
                <td className="p-3 font-medium text-slate-600 dark:text-slate-300">
                  {order.assignedStaff || 'Unassigned'}
                </td>
                <td className="p-3 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={() => handleOpenDetails(order)}
                      className="p-1.5 text-slate-500 hover:text-[#E7180B] hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                      title="View Order Details & Invoice"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDownloadPDF(order)}
                      className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 rounded-lg transition-colors"
                      title="Download PDF Invoice"
                    >
                      <FileText className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Invoice & Details Modal */}
      <Modal
        isOpen={isInvoiceModalOpen}
        onClose={() => setIsInvoiceModalOpen(false)}
        title={`Tax Invoice & Delivery Details: ${selectedOrder?.orderNumber}`}
        maxWidth="2xl"
      >
        {selectedOrder && (
          <div className="space-y-6 text-xs text-slate-800 dark:text-slate-200">
            {/* Action Bar inside modal */}
            <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
              <span className="font-bold text-slate-600 dark:text-slate-300">Quick Invoice Actions</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handlePrintThermalInvoice}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 text-slate-800 dark:text-slate-100 font-bold"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Thermal Print</span>
                </button>
                <button
                  onClick={() => handleDownloadPDF(selectedOrder)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E7180B] text-white font-bold hover:bg-[#C51105]"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </button>
              </div>
            </div>

            {/* Customer & Address Details */}
            <div className="grid grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-900/40 p-4 rounded-xl">
              <div>
                <p className="font-extrabold uppercase text-slate-400 text-[10px]">Customer Details</p>
                <p className="font-bold text-sm text-slate-900 dark:text-white mt-1">{selectedOrder.customerName}</p>
                <p className="text-slate-500 mt-0.5">{selectedOrder.customerPhone}</p>
                <p className="text-slate-500">{selectedOrder.customerEmail}</p>
              </div>
              <div>
                <p className="font-extrabold uppercase text-slate-400 text-[10px]">Delivery Address</p>
                <p className="text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">{selectedOrder.shippingAddress}</p>
                {selectedOrder.notes && (
                  <p className="mt-2 text-rose-600 font-bold bg-rose-50 dark:bg-rose-950/40 p-2 rounded-lg">
                    Note: {selectedOrder.notes}
                  </p>
                )}
              </div>
            </div>

            {/* Items Table */}
            <div>
              <p className="font-bold uppercase text-slate-400 text-[10px] mb-2">Seafood Order Items</p>
              <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-slate-100 dark:bg-slate-900 font-bold text-slate-600 dark:text-slate-300">
                    <tr>
                      <th className="p-2">Item</th>
                      <th className="p-2">Price</th>
                      <th className="p-2">Qty</th>
                      <th className="p-2 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                    {selectedOrder.items.map((it, idx) => (
                      <tr key={idx}>
                        <td className="p-2 font-bold">{it.name}</td>
                        <td className="p-2">₹{it.price}</td>
                        <td className="p-2">{it.quantity} {it.unit}</td>
                        <td className="p-2 text-right font-bold">₹{(it.price * it.quantity).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Financial Totals */}
            <div className="flex flex-col items-end gap-1 text-xs border-t border-slate-200 dark:border-slate-700 pt-3">
              <p className="text-slate-500">Subtotal: <span className="font-bold text-slate-900 dark:text-white">₹{selectedOrder.totalAmount.toFixed(2)}</span></p>
              <p className="text-slate-500">Delivery Charge (₹10/km): <span className="font-bold text-slate-900 dark:text-white">₹{selectedOrder.deliveryFee.toFixed(2)}</span></p>
              <p className="text-slate-500">Discount: <span className="font-bold text-emerald-600">-₹{selectedOrder.discountAmount.toFixed(2)}</span></p>
              <p className="text-base font-black text-[#E7180B] mt-1">
                Grand Total: ₹{(selectedOrder.totalAmount + selectedOrder.deliveryFee - selectedOrder.discountAmount).toFixed(2)}
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

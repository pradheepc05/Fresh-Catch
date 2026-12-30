import React, { useState, useEffect } from 'react';
import { 
  Warehouse, 
  ArrowUpRight, 
  ArrowDownLeft, 
  AlertTriangle, 
  Clock, 
  Plus, 
  History, 
  CheckCircle2, 
  Calendar, 
  Layers,
  FileSpreadsheet
} from 'lucide-react';
import { InventoryItem, StockMovement } from '@fresh-catch/shared/types';
import { Badge } from '@admin/components/Badge';
import { Modal } from '@admin/components/Modal';
import { exportToCSV } from '@fresh-catch/shared/constants/exportUtils';
import { apiService } from '@fresh-catch/api-client/apiService';
import { useNotifications } from '@client/hooks/NotificationContext';

interface InventoryViewProps {
  inventory: InventoryItem[];
  onUpdateStock: (id: string, newAvailable: number, reason: string) => void;
}

export const InventoryView: React.FC<InventoryViewProps> = ({
  inventory,
  onUpdateStock
}) => {
  const { addToast } = useNotifications();
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [movementType, setMovementType] = useState<'Stock In' | 'Stock Out' | 'Adjustment'>('Stock In');
  const [adjustQty, setAdjustQty] = useState(10);
  const [reasonText, setReasonText] = useState('Fresh harbor shipment receiving');

  // Audit Log State (synced from backend API)
  const [movementsHistory, setMovementsHistory] = useState<StockMovement[]>([]);
  const [freshnessSummary, setFreshnessSummary] = useState<Record<string, number>>({});

  useEffect(() => {
    apiService.getStockMovements().then(setMovementsHistory).catch(() => {});
    apiService.getFreshnessReport().then((res) => setFreshnessSummary(res.summary || {})).catch(() => {});
  }, [inventory]);

  const totalValuation = inventory.reduce((acc, item) => acc + item.currentStock * item.costPrice, 0);
  const lowStockCount = inventory.filter(i => i.status === 'Low' || i.status === 'Critical').length;

  const handleOpenAdjustment = (item: InventoryItem) => {
    setSelectedItem(item);
    setAdjustQty(10);
    setReasonText('Harbour shipment batch check');
    setIsStockModalOpen(true);
  };

  const handleApplyMovement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    const delta = movementType === 'Stock Out' ? -Math.abs(adjustQty) : Math.abs(adjustQty);
    const newStock = Math.max(0, selectedItem.availableStock + delta);

    onUpdateStock(selectedItem.id, newStock, reasonText);

    const newMov: StockMovement = {
      id: `MOV-${Date.now()}`,
      inventoryId: selectedItem.id,
      productName: selectedItem.productName,
      type: movementType,
      quantity: delta,
      reason: reasonText,
      timestamp: new Date().toISOString(),
      staffName: "Admin User"
    };

    setMovementsHistory([newMov, ...movementsHistory]);
    addToast(`Updated stock for ${selectedItem.productName} by ${delta} units`, 'success');
    setIsStockModalOpen(false);
  };

  const handleExportInventory = () => {
    const exportData = inventory.map(i => ({
      Item_ID: i.id,
      SKU: i.sku,
      Product: i.productName,
      Batch_Number: i.batchNumber,
      Current_Stock: i.currentStock,
      Available_Stock: i.availableStock,
      Reserved_Stock: i.reservedStock,
      Cost_Price: i.costPrice,
      Total_Valuation: i.currentStock * i.costPrice,
      Expiry_Date: i.expiryDate,
      Warehouse: i.warehouseLocation,
      Status: i.status
    }));
    exportToCSV(exportData, 'FreshCatch_Inventory_Ledger.csv');
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-10">
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Real-Time Seafood Inventory Ledger
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Cold storage warehouse tracking, batch numbers, temperature controls & expiry alerts.
          </p>
        </div>

        <button
          onClick={handleExportInventory}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors"
        >
          <FileSpreadsheet className="w-4 h-4 text-[#E7180B]" />
          <span>Export Inventory CSV</span>
        </button>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700/60 shadow-xs">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Stock Valuation</p>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">₹{totalValuation.toLocaleString()}</p>
          <span className="text-[10px] text-emerald-600 font-bold">Cold Storage Asset Value</span>
        </div>

        <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700/60 shadow-xs">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Low / Critical Alerts</p>
          <p className="text-2xl font-black text-rose-600 mt-1">{lowStockCount} Items</p>
          <span className="text-[10px] text-slate-400">Requires PO Reorder</span>
        </div>

        <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700/60 shadow-xs">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Batches</p>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{inventory.length} Batches</p>
          <span className="text-[10px] text-slate-400">Inspected Today</span>
        </div>

        <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700/60 shadow-xs">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Freshness & Expiry</p>
          <p className={`text-2xl font-black mt-1 ${(freshnessSummary.expired || 0) > 0 ? 'text-rose-600' : (freshnessSummary.expiringSoon || 0) + (freshnessSummary.critical || 0) > 0 ? 'text-amber-500' : 'text-emerald-500'}`}>
            {freshnessSummary.fresh ?? inventory.length} Fresh
          </p>
          <span className="text-[10px] text-slate-400">
            {freshnessSummary.expiringSoon || 0} expiring soon · {freshnessSummary.expired || 0} expired
          </span>
        </div>
      </div>

      {/* Main Inventory Table */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/60 shadow-xs overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider border-b border-slate-100 dark:border-slate-700">
            <tr>
              <th className="p-3">Product Name</th>
              <th className="p-3">Batch & SKU</th>
              <th className="p-3">Current Stock</th>
              <th className="p-3">Available / Reserved</th>
              <th className="p-3">Cost Price</th>
              <th className="p-3">Expiry Date</th>
              <th className="p-3">Warehouse Bay</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Stock Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
            {inventory.map(item => (
              <tr key={item.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-700/30 transition-colors">
                <td className="p-3 font-bold text-slate-900 dark:text-white">
                  {item.productName}
                </td>
                <td className="p-3">
                  <p className="font-mono font-bold text-slate-700 dark:text-slate-300">{item.batchNumber}</p>
                  <p className="text-[10px] text-slate-400">{item.sku}</p>
                </td>
                <td className="p-3 font-bold text-slate-900 dark:text-white">
                  {item.currentStock} units
                </td>
                <td className="p-3 font-semibold text-slate-700 dark:text-slate-300">
                  <span className="text-emerald-600">{item.availableStock} Avail</span> / <span className="text-amber-600">{item.reservedStock} Res</span>
                </td>
                <td className="p-3 font-bold text-slate-900 dark:text-white">
                  ₹{item.costPrice}
                </td>
                <td className="p-3">
                  <span className="flex items-center gap-1 font-semibold text-slate-700 dark:text-slate-300">
                    <Clock className="w-3 h-3 text-slate-400" />
                    {item.expiryDate}
                  </span>
                </td>
                <td className="p-3 text-slate-500 font-medium">
                  {item.warehouseLocation}
                </td>
                <td className="p-3">
                  <Badge label={item.status} variant={item.status === 'Critical' || item.status === 'Expired' ? 'out_of_stock' : item.status === 'Low' ? 'low_stock' : 'in_stock'} />
                </td>
                <td className="p-3 text-right">
                  <button
                    onClick={() => handleOpenAdjustment(item)}
                    className="px-3 py-1.5 rounded-xl bg-[#E7180B] hover:bg-[#C51105] text-white font-bold text-[11px] shadow-xs transition-colors"
                  >
                    Adjust Stock
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Live Stock Movement Ledger */}
      {movementsHistory.length > 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/60 shadow-xs overflow-x-auto">
          <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <History className="w-4 h-4 text-[#E7180B]" /> Real-Time Stock Movement Ledger
            </h3>
            <span className="text-[10px] font-bold uppercase text-slate-400">
              {movementsHistory.length} recorded events
            </span>
          </div>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider border-b border-slate-100 dark:border-slate-700">
              <tr>
                <th className="p-3">Product</th>
                <th className="p-3">Type</th>
                <th className="p-3">Qty Delta</th>
                <th className="p-3">Reason</th>
                <th className="p-3">Staff</th>
                <th className="p-3 text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
              {movementsHistory.slice(0, 8).map((mov) => (
                <tr key={mov.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-700/30">
                  <td className="p-3 font-bold text-slate-900 dark:text-white">{mov.productName}</td>
                  <td className="p-3 font-semibold text-slate-600 dark:text-slate-300">{mov.type}</td>
                  <td className={`p-3 font-black ${mov.quantity >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {mov.quantity >= 0 ? `+${mov.quantity}` : mov.quantity}
                  </td>
                  <td className="p-3 text-slate-500">{mov.reason}</td>
                  <td className="p-3 text-slate-500">{mov.staffName}</td>
                  <td className="p-3 text-right font-mono text-slate-400">
                    {new Date(mov.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Stock Adjust Modal */}
      <Modal
        isOpen={isStockModalOpen}
        onClose={() => setIsStockModalOpen(false)}
        title={`Adjust Stock Ledger: ${selectedItem?.productName}`}
      >
        <form onSubmit={handleApplyMovement} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Movement Type</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setMovementType('Stock In')}
                className={`py-2 rounded-xl font-bold border transition-colors ${
                  movementType === 'Stock In' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-600'
                }`}
              >
                Stock In (+ Receipts)
              </button>
              <button
                type="button"
                onClick={() => setMovementType('Stock Out')}
                className={`py-2 rounded-xl font-bold border transition-colors ${
                  movementType === 'Stock Out' ? 'bg-rose-600 text-white border-rose-600' : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-600'
                }`}
              >
                Stock Out (- Damage)
              </button>
              <button
                type="button"
                onClick={() => setMovementType('Adjustment')}
                className={`py-2 rounded-xl font-bold border transition-colors ${
                  movementType === 'Adjustment' ? 'bg-amber-600 text-white border-amber-600' : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-600'
                }`}
              >
                Audit Adjustment
              </button>
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Quantity Offset</label>
            <input
              type="number"
              required
              value={adjustQty}
              onChange={e => setAdjustQty(Number(e.target.value))}
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Audit Note / Reason</label>
            <input
              type="text"
              required
              value={reasonText}
              onChange={e => setReasonText(e.target.value)}
              placeholder="e.g. Received fresh shipment from Pier 12 Dock"
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setIsStockModalOpen(false)}
              className="px-4 py-2 rounded-xl font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl font-bold bg-[#E7180B] hover:bg-[#C51105] text-white shadow-md"
            >
              Post Ledger Update
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

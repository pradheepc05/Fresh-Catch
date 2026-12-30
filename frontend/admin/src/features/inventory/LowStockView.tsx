import React, { useState, useEffect } from 'react';
import { AlertTriangle, RefreshCw, Send, CheckCircle2, Clock } from 'lucide-react';
import { Product, BatchFreshnessInfo } from '@fresh-catch/shared/types';
import { Modal } from '@admin/components/Modal';
import { apiService } from '@fresh-catch/api-client/apiService';
import { useNotifications } from '@client/hooks/NotificationContext';

interface LowStockViewProps {
  products?: Product[];
  onRestock?: (productId: string, addQty: number) => void;
}

export const LowStockView: React.FC<LowStockViewProps> = ({ products = [], onRestock = (_productId: string, _addQty: number) => {} }) => {
  const { addToast } = useNotifications();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [restockQty, setRestockQty] = useState(50);
  const [supplierName, setSupplierName] = useState('Coastline Fisheries Ltd');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [freshnessBatches, setFreshnessBatches] = useState<BatchFreshnessInfo[]>([]);

  useEffect(() => {
    apiService
      .getFreshnessReport()
      .then((res) => setFreshnessBatches(res.batches || []))
      .catch(() => {});
  }, [products]);

  const expiryAlerts = freshnessBatches.filter((b) => b.freshnessLevel !== 'Fresh');

  const lowStockItems = products.filter(p => p.stockQuantity <= 10);

  const handleOpenRestock = (p: Product) => {
    setSelectedProduct(p);
    setRestockQty(50);
    setIsModalOpen(true);
  };

  const handleCreatePO = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedProduct) {
      onRestock(selectedProduct.id, restockQty);
      addToast(`Purchase Order issued to ${supplierName} for ${restockQty} units of ${selectedProduct.name}`, 'success');
      setIsModalOpen(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-10">
      <div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          Low Stock & Critical Inventory Hub
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Automated restock threshold alerts, harbour supplier reordering, and critical stock warnings.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 p-4 rounded-2xl">
          <div className="flex items-center gap-2 text-rose-700 dark:text-rose-300 font-bold text-xs">
            <AlertTriangle className="w-4 h-4" /> Critical Stock Level (&le; 5 units)
          </div>
          <p className="text-2xl font-black text-rose-900 dark:text-rose-100 mt-2">
            {products.filter(p => p.stockQuantity > 0 && p.stockQuantity <= 5).length} Products
          </p>
        </div>

        <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-4 rounded-2xl">
          <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300 font-bold text-xs">
            <AlertTriangle className="w-4 h-4" /> Low Stock Warning (&le; 10 units)
          </div>
          <p className="text-2xl font-black text-amber-900 dark:text-amber-100 mt-2">
            {products.filter(p => p.stockQuantity > 5 && p.stockQuantity <= 10).length} Products
          </p>
        </div>

        <div className="bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 rounded-2xl">
          <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-bold text-xs">
            <RefreshCw className="w-4 h-4" /> Out of Stock (0 units)
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white mt-2">
            {products.filter(p => p.stockQuantity === 0).length} Products
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/60 shadow-xs overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider border-b border-slate-100 dark:border-slate-700">
            <tr>
              <th className="p-3">Product Name</th>
              <th className="p-3">SKU</th>
              <th className="p-3">Category</th>
              <th className="p-3">Stock Left</th>
              <th className="p-3">Suggested Reorder</th>
              <th className="p-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
            {lowStockItems.map(p => (
              <tr key={p.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-700/30 transition-colors">
                <td className="p-3 font-bold text-slate-900 dark:text-white">{p.name}</td>
                <td className="p-3 font-mono text-slate-500">{p.sku}</td>
                <td className="p-3 font-medium text-slate-600 dark:text-slate-300">{p.category}</td>
                <td className="p-3 font-black text-rose-600">{p.stockQuantity} {p.unit}</td>
                <td className="p-3 font-bold text-emerald-600">+50 {p.unit} (Coastline Fisheries)</td>
                <td className="p-3 text-right">
                  <button
                    onClick={() => handleOpenRestock(p)}
                    className="px-3 py-1.5 rounded-xl bg-[#E7180B] hover:bg-[#C51105] text-white font-bold text-[11px] shadow-xs"
                  >
                    Generate PO Reorder
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Seafood Expiry & Freshness Monitoring */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/60 shadow-xs overflow-x-auto">
        <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-500" />
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">
              Seafood Expiry & Freshness Monitoring
            </h3>
          </div>
          <span className="text-[11px] font-bold text-slate-400">
            {expiryAlerts.length} batch{expiryAlerts.length === 1 ? '' : 'es'} needing attention
          </span>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider border-b border-slate-100 dark:border-slate-700">
            <tr>
              <th className="p-3">Product</th>
              <th className="p-3">Batch</th>
              <th className="p-3">Temperature Band</th>
              <th className="p-3">Expiry</th>
              <th className="p-3">Hours Left</th>
              <th className="p-3 text-right">Freshness</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
            {(expiryAlerts.length > 0 ? expiryAlerts : freshnessBatches).map((b) => (
              <tr key={b.inventoryId} className="hover:bg-slate-50/60 dark:hover:bg-slate-700/30">
                <td className="p-3 font-bold text-slate-900 dark:text-white">{b.productName}</td>
                <td className="p-3 font-mono text-slate-500">{b.batchNumber}</td>
                <td className="p-3 text-slate-600 dark:text-slate-300">{b.temperatureBand}</td>
                <td className="p-3 text-slate-500">{b.expiryDate}</td>
                <td className="p-3 font-bold text-slate-700 dark:text-slate-200">
                  {b.hoursRemaining <= 0 ? 'Expired' : `${b.hoursRemaining}h`}
                </td>
                <td className="p-3 text-right">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                      b.freshnessLevel === 'Expired' || b.freshnessLevel === 'Critical'
                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                        : b.freshnessLevel === 'Expiring Soon'
                          ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                          : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                    }`}
                  >
                    {b.freshnessLevel}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={`Purchase Order Reorder: ${selectedProduct?.name}`}
      >
        <form onSubmit={handleCreatePO} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Select Preferred Supplier</label>
            <select
              value={supplierName}
              onChange={e => setSupplierName(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            >
              <option value="Coastline Fisheries Ltd">Coastline Fisheries Ltd (Sassoon Dock, Mumbai)</option>
              <option value="Arabian Sea Marine Foods">Arabian Sea Marine Foods (Kochi Harbour)</option>
              <option value="Malabar Aqua Exports">Malabar Aqua Exports (Mangalore Port)</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Reorder Quantity</label>
            <input
              type="number"
              required
              value={restockQty}
              onChange={e => setRestockQty(Number(e.target.value))}
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl font-bold bg-[#E7180B] hover:bg-[#C51105] text-white shadow-md"
            >
              Issue Purchase Order
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

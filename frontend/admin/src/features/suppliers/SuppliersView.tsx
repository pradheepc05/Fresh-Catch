import React, { useState } from 'react';
import { Plus, Edit3, Trash2, Truck, FileText } from 'lucide-react';
import { Supplier } from '@fresh-catch/shared/types';
import { Modal } from '@admin/components/Modal';
import { useNotifications } from '@client/hooks/NotificationContext';

interface SuppliersViewProps {
  suppliers: Supplier[];
  onAddSupplier: (s: Supplier) => void;
  onUpdateSupplier: (s: Supplier) => void;
  onDeleteSupplier: (id: string) => void;
}

export const SuppliersView: React.FC<SuppliersViewProps> = ({
  suppliers,
  onAddSupplier,
  onUpdateSupplier,
  onDeleteSupplier
}) => {
  const { addToast } = useNotifications();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    company: '',
    phone: '',
    email: '',
    gstNumber: '',
    productsSuppliedString: 'Seer Fish, White Pomfret',
    outstandingBalance: 0,
    totalPurchases: 500000,
    address: 'Sassoon Dock Harbour Pier, Mumbai'
  });

  const handleOpenAddModal = () => {
    setEditingSupplier(null);
    setFormData({
      name: '',
      company: '',
      phone: '+91 ',
      email: '',
      gstNumber: '27AAACC1234F1Z5',
      productsSuppliedString: '',
      outstandingBalance: 0,
      totalPurchases: 0,
      address: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (s: Supplier) => {
    setEditingSupplier(s);
    setFormData({
      name: s.name,
      company: s.company,
      phone: s.phone,
      email: s.email,
      gstNumber: s.gstNumber,
      productsSuppliedString: s.productsSupplied.join(', '),
      outstandingBalance: s.outstandingBalance,
      totalPurchases: s.totalPurchases,
      address: s.address
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;

    const prods = formData.productsSuppliedString.split(',').map(p => p.trim()).filter(Boolean);

    if (editingSupplier) {
      onUpdateSupplier({
        ...editingSupplier,
        name: formData.name,
        company: formData.company,
        phone: formData.phone,
        email: formData.email,
        gstNumber: formData.gstNumber,
        productsSupplied: prods,
        outstandingBalance: formData.outstandingBalance,
        address: formData.address
      });
      addToast(`Updated supplier: ${formData.name}`, 'success');
    } else {
      const newSup: Supplier = {
        id: `SUP-${Math.floor(10 + Math.random() * 90)}`,
        name: formData.name,
        company: formData.company || formData.name,
        phone: formData.phone,
        email: formData.email,
        gstNumber: formData.gstNumber,
        productsSupplied: prods,
        outstandingBalance: formData.outstandingBalance,
        totalPurchases: formData.totalPurchases,
        address: formData.address,
        status: 'Active'
      };
      onAddSupplier(newSup);
      addToast(`Added supplier: ${formData.name}`, 'success');
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Harbour & Vendor Suppliers Directory
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Manage seafood harbour vendors, GST compliance, and outstanding purchase balances.
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E7180B] hover:bg-[#C51105] text-white text-xs font-bold shadow-md transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Supplier</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {suppliers.map(sup => (
          <div key={sup.id} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/60 p-5 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-base">{sup.name}</h3>
                  <p className="text-xs text-slate-400">{sup.company}</p>
                </div>
                <span className="font-mono text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-700 font-bold text-slate-700 dark:text-slate-200">
                  GST: {sup.gstNumber}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300 mt-3 bg-slate-50 dark:bg-slate-900/40 p-3 rounded-xl">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Phone</span>
                  <span className="font-semibold">{sup.phone}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Email</span>
                  <span className="font-semibold truncate block">{sup.email}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Total Purchases</span>
                  <span className="font-black text-slate-900 dark:text-white">₹{sup.totalPurchases.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Outstanding Ledger</span>
                  <span className={`font-black ${sup.outstandingBalance > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                    ₹{sup.outstandingBalance.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="mt-3">
                <span className="text-[10px] font-bold text-slate-400 uppercase">Products Supplied:</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {sup.productsSupplied.map(p => (
                    <span key={p} className="px-2 py-0.5 rounded-md bg-red-50 dark:bg-red-950/40 text-[#E7180B] dark:text-red-300 text-[10px] font-bold">
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-end gap-2">
              <button
                onClick={() => handleOpenEditModal(sup)}
                className="p-1.5 text-slate-500 hover:text-[#E7180B] rounded-lg transition-colors"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  onDeleteSupplier(sup.id);
                  addToast(`Deleted ${sup.name}`, 'warning');
                }}
                className="p-1.5 text-slate-500 hover:text-rose-600 rounded-lg transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingSupplier ? "Edit Supplier" : "Add Supplier"}
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Supplier / Contact Person *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Coastline Fisheries"
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Company Name</label>
              <input
                type="text"
                value={formData.company}
                onChange={e => setFormData({ ...formData, company: e.target.value })}
                placeholder="e.g. Coastline Marine Pvt Ltd"
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">GSTIN Number</label>
              <input
                type="text"
                value={formData.gstNumber}
                onChange={e => setFormData({ ...formData, gstNumber: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Phone Number</label>
              <input
                type="text"
                value={formData.phone}
                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Products Supplied (Comma separated)</label>
            <input
              type="text"
              value={formData.productsSuppliedString}
              onChange={e => setFormData({ ...formData, productsSuppliedString: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Outstanding Payable Balance (₹)</label>
            <input
              type="number"
              value={formData.outstandingBalance}
              onChange={e => setFormData({ ...formData, outstandingBalance: Number(e.target.value) })}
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
              Save Supplier
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

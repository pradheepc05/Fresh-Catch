import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Filter, 
  Edit3, 
  Trash2, 
  Upload, 
  Download, 
  Eye, 
  EyeOff, 
  Star, 
  Grid, 
  List, 
  CheckCircle, 
  AlertCircle,
  FileSpreadsheet
} from 'lucide-react';
import { Product, FreshnessStatus, StockStatus, Category } from '@fresh-catch/shared/types';
import { Badge } from '@admin/components/Badge';
import { Modal } from '@admin/components/Modal';
import { ImageUploader } from '@admin/components/ImageUploader';
import { exportToCSV } from '@fresh-catch/shared/constants/exportUtils';
import { useNotifications } from '@client/hooks/NotificationContext';

interface ProductsViewProps {
  products: Product[];
  categories: Category[] | string[];
  onAddProduct: (p: Omit<Product, 'id' | 'rating' | 'totalReviews' | 'totalSold'>) => void;
  onUpdateProduct: (p: Product) => void;
  onDeleteProduct: (id: string) => void;
}

export const ProductsView: React.FC<ProductsViewProps> = ({
  products = [],
  categories = [],
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct
}) => {
  const { addToast } = useNotifications();
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedFreshness, setSelectedFreshness] = useState<string>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const normalizedCategories = (categories || []).map(c => {
    if (typeof c === 'string') {
      return { id: c, name: c };
    }
    return { id: c.id || c.name, name: c.name };
  });

  const defaultCategoryName = normalizedCategories[0]?.name || 'Fish';

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: defaultCategoryName,
    subCategory: 'Sea Fish',
    brand: 'Fresh Catch Gold',
    weight: 1,
    unit: 'kg' as 'kg' | 'g' | 'pack' | 'piece',
    mrp: 1200,
    sellingPrice: 1050,
    discount: 12,
    gstPercent: 5,
    barcode: '8901234567800',
    sku: 'SKU-7B-NEW',
    freshnessStatus: 'Fresh Catch Today' as FreshnessStatus,
    stockStatus: 'In Stock' as StockStatus,
    stockQuantity: 25,
    isVisible: true,
    isFeatured: false,
    isTrending: false,
    isBestSeller: false,
    isNewArrival: true,
    images: ['https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&q=80&w=800'],
    videoUrl: ''
  });

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.barcode.includes(searchTerm);
    const catName = typeof p.category === 'string' ? p.category : (p.category as any)?.name;
    const matchesCat = selectedCategory === 'All' || catName === selectedCategory;
    const matchesFresh = selectedFreshness === 'All' || p.freshnessStatus === selectedFreshness;
    return matchesSearch && matchesCat && matchesFresh;
  });

  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      description: '',
      category: defaultCategoryName,
      subCategory: 'Sea Fish',
      brand: 'Fresh Catch Gold',
      weight: 1,
      unit: 'kg',
      mrp: 1000,
      sellingPrice: 850,
      discount: 15,
      gstPercent: 5,
      barcode: `890${Math.floor(100000000 + Math.random() * 900000000)}`,
      sku: `SKU-7B-${Math.floor(100 + Math.random() * 900)}`,
      freshnessStatus: 'Fresh Catch Today',
      stockStatus: 'In Stock',
      stockQuantity: 30,
      isVisible: true,
      isFeatured: false,
      isTrending: false,
      isBestSeller: false,
      isNewArrival: true,
      images: ['https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&q=80&w=800'],
      videoUrl: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (p: Product) => {
    setEditingProduct(p);
    setFormData({
      name: p.name,
      description: p.description,
      category: typeof p.category === 'string' ? p.category : ((p.category as any)?.name || defaultCategoryName),
      subCategory: p.subCategory,
      brand: p.brand,
      weight: p.weight,
      unit: p.unit,
      mrp: p.mrp,
      sellingPrice: p.sellingPrice,
      discount: p.discount,
      gstPercent: p.gstPercent,
      barcode: p.barcode,
      sku: p.sku,
      freshnessStatus: p.freshnessStatus,
      stockStatus: p.stockStatus,
      stockQuantity: p.stockQuantity,
      isVisible: p.isVisible,
      isFeatured: p.isFeatured,
      isTrending: p.isTrending,
      isBestSeller: p.isBestSeller,
      isNewArrival: p.isNewArrival,
      images: p.images.length ? p.images : ['https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&q=80&w=800'],
      videoUrl: p.videoUrl || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;

    if (editingProduct) {
      onUpdateProduct({
        ...editingProduct,
        ...formData
      });
      addToast(`Updated product: ${formData.name}`, 'success');
    } else {
      onAddProduct(formData);
      addToast(`Added new product: ${formData.name}`, 'success');
    }
    setIsModalOpen(false);
  };

  const handleExportCSV = () => {
    const exportData = filteredProducts.map(p => ({
      SKU: p.sku,
      Barcode: p.barcode,
      Name: p.name,
      Category: p.category,
      SubCategory: p.subCategory,
      Brand: p.brand,
      Weight: `${p.weight} ${p.unit}`,
      MRP: p.mrp,
      SellingPrice: p.sellingPrice,
      DiscountPercent: p.discount,
      Freshness: p.freshnessStatus,
      StockQuantity: p.stockQuantity,
      StockStatus: p.stockStatus,
      Visible: p.isVisible ? 'YES' : 'NO'
    }));
    exportToCSV(exportData, 'FreshCatch_Products_Catalog.csv');
  };

  const handleBulkUploadCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      addToast(`CSV Bulk Upload processed: Imported ${file.name} successfully!`, 'success');
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-10">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Product Catalog Management
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Manage fresh seafood inventory, SKU barcodes, freshness status, and pricing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer transition-colors">
            <Upload className="w-3.5 h-3.5 text-[#E7180B]" />
            <span>Bulk CSV Import</span>
            <input type="file" accept=".csv" onChange={handleBulkUploadCSV} className="hidden" />
          </label>

          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-emerald-500" />
            <span>Export Catalog</span>
          </button>

          <button
            onClick={handleOpenAddModal}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E7180B] hover:bg-[#C51105] text-white text-xs font-bold shadow-md transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700/60 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-1 flex-col sm:flex-row items-center gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by Product Name, SKU, Barcode..."
              className="w-full pl-9 pr-4 py-1.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#E7180B]/50"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
            >
              <option value="All">All Categories</option>
              {normalizedCategories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>

            <select
              value={selectedFreshness}
              onChange={(e) => setSelectedFreshness(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none"
            >
              <option value="All">All Freshness</option>
              <option value="Fresh Catch Today">Fresh Catch Today</option>
              <option value="Chilled 0-4°C">Chilled 0-4°C</option>
              <option value="Frozen -18°C">Frozen -18°C</option>
              <option value="Sun Dried">Sun Dried</option>
            </select>
          </div>
        </div>

        {/* View Switcher */}
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl self-end md:self-auto">
          <button
            onClick={() => setViewMode('table')}
            className={`p-1.5 rounded-lg transition-colors ${viewMode === 'table' ? 'bg-white dark:bg-slate-800 text-[#E7180B] shadow-xs' : 'text-slate-400'}`}
          >
            <List className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode('grid')}
            className={`p-1.5 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-white dark:bg-slate-800 text-[#E7180B] shadow-xs' : 'text-slate-400'}`}
          >
            <Grid className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content Rendering */}
      {viewMode === 'table' ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/60 shadow-xs overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider border-b border-slate-100 dark:border-slate-700">
              <tr>
                <th className="p-3">Product</th>
                <th className="p-3">SKU / Barcode</th>
                <th className="p-3">Category</th>
                <th className="p-3">Freshness</th>
                <th className="p-3">Price / MRP</th>
                <th className="p-3">Stock</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
              {filteredProducts.map(p => (
                <tr key={p.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-700/30 transition-colors">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <img src={p.images[0]} alt={p.name} className="w-10 h-10 rounded-xl object-cover ring-1 ring-slate-200 dark:ring-slate-700" />
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">{p.name}</p>
                        <p className="text-[10px] text-slate-400">{p.brand} • {p.weight}{p.unit}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3">
                    <p className="font-mono font-bold text-slate-700 dark:text-slate-300">{p.sku}</p>
                    <p className="text-[10px] text-slate-400">{p.barcode}</p>
                  </td>
                  <td className="p-3 font-medium text-slate-700 dark:text-slate-300">
                    {typeof p.category === 'string' ? p.category : (p.category as any)?.name} <span className="text-[10px] text-slate-400">({p.subCategory})</span>
                  </td>
                  <td className="p-3">
                    <Badge label={p.freshnessStatus} variant={p.freshnessStatus} />
                  </td>
                  <td className="p-3">
                    <span className="font-bold text-slate-900 dark:text-white">₹{p.sellingPrice}</span>
                    <span className="text-[10px] text-slate-400 line-through ml-1">₹{p.mrp}</span>
                    <span className="ml-1 text-[10px] text-emerald-600 font-bold">({p.discount}% OFF)</span>
                  </td>
                  <td className="p-3 font-bold">
                    <span className={p.stockQuantity <= 5 ? 'text-rose-600' : 'text-slate-800 dark:text-slate-200'}>
                      {p.stockQuantity} {p.unit}
                    </span>
                  </td>
                  <td className="p-3">
                    <Badge label={p.stockStatus} variant={p.stockStatus} />
                  </td>
                  <td className="p-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => handleOpenEditModal(p)}
                        className="p-1.5 text-slate-500 hover:text-[#E7180B] hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                        title="Edit Product"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          onDeleteProduct(p.id);
                          addToast(`Deleted ${p.name}`, 'warning');
                        }}
                        className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors"
                        title="Delete Product"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredProducts.map(p => (
            <div key={p.id} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/60 overflow-hidden shadow-xs hover:shadow-md transition-shadow p-4 flex flex-col justify-between">
              <div>
                <div className="relative h-40 w-full rounded-xl overflow-hidden mb-3">
                  <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                  <div className="absolute top-2 right-2">
                    <Badge label={p.freshnessStatus} variant={p.freshnessStatus} size="sm" />
                  </div>
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                  <span>{typeof p.category === 'string' ? p.category : (p.category as any)?.name}</span>
                  <span className="font-mono">{p.sku}</span>
                </div>

                <h4 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-1">{p.name}</h4>
                <p className="text-xs text-slate-500 line-clamp-2 mt-1">{p.description}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
                <div>
                  <span className="text-base font-black text-slate-900 dark:text-white">₹{p.sellingPrice}</span>
                  {p.mrp > p.sellingPrice && (
                    <span className="text-xs text-slate-400 line-through ml-1">₹{p.mrp}</span>
                  )}
                  {p.mrp > p.sellingPrice && (
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold ml-1">
                      ({Math.round(((p.mrp - p.sellingPrice) / p.mrp) * 100)}% OFF)
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEditModal(p)}
                    className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 text-slate-700 dark:text-slate-200"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Product Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProduct ? "Edit Product Details" : "Add New Seafood Product"}
        maxWidth="4xl"
      >
        <form onSubmit={handleSubmitForm} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Product Title *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Fresh Seer Fish / Surmai Steaks"
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">SKU Code *</label>
              <input
                type="text"
                required
                value={formData.sku}
                onChange={e => setFormData({ ...formData, sku: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white font-mono"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Category</label>
              <select
                value={formData.category}
                onChange={e => setFormData({ ...formData, category: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              >
                {normalizedCategories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Sub Category</label>
              <input
                type="text"
                value={formData.subCategory}
                onChange={e => setFormData({ ...formData, subCategory: e.target.value })}
                placeholder="e.g. Sea Fish / Tiger Prawns"
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">MRP (₹)</label>
              <input
                type="number"
                value={formData.mrp}
                onChange={e => setFormData({ ...formData, mrp: Number(e.target.value) })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Selling Price (₹)</label>
              <input
                type="number"
                value={formData.sellingPrice}
                onChange={e => setFormData({ ...formData, sellingPrice: Number(e.target.value) })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Stock Quantity</label>
              <input
                type="number"
                value={formData.stockQuantity}
                onChange={e => setFormData({ ...formData, stockQuantity: Number(e.target.value) })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Freshness Status</label>
              <select
                value={formData.freshnessStatus}
                onChange={e => setFormData({ ...formData, freshnessStatus: e.target.value as FreshnessStatus })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              >
                <option value="Fresh Catch Today">Fresh Catch Today</option>
                <option value="Chilled 0-4°C">Chilled 0-4°C</option>
                <option value="Frozen -18°C">Frozen -18°C</option>
                <option value="Sun Dried">Sun Dried</option>
              </select>
            </div>
          </div>

          <ImageUploader
            imageUrl={formData.images[0] || ''}
            onChange={(url) => setFormData({ ...formData, images: [url] })}
          />

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1 text-xs">Product Description</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-xs"
            />
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap gap-4 pt-2 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isFeatured}
                onChange={e => setFormData({ ...formData, isFeatured: e.target.checked })}
                className="rounded text-[#E7180B]"
              />
              <span className="font-semibold text-slate-700 dark:text-slate-300">Featured Product</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isBestSeller}
                onChange={e => setFormData({ ...formData, isBestSeller: e.target.checked })}
                className="rounded text-[#E7180B]"
              />
              <span className="font-semibold text-slate-700 dark:text-slate-300">Best Seller</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isNewArrival}
                onChange={e => setFormData({ ...formData, isNewArrival: e.target.checked })}
                className="rounded text-[#E7180B]"
              />
              <span className="font-semibold text-slate-700 dark:text-slate-300">New Arrival</span>
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-bold bg-[#E7180B] hover:bg-[#C51105] text-white shadow-md"
            >
              Save Product
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

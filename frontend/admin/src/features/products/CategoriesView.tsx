import React, { useState } from 'react';
import { Plus, Edit3, Trash2, Eye, EyeOff, MoveUp, MoveDown, Boxes } from 'lucide-react';
import { Category, Product } from '@fresh-catch/shared/types';
import { Modal } from '@admin/components/Modal';
import { ImageUploader } from '@admin/components/ImageUploader';
import { useNotifications } from '@client/hooks/NotificationContext';

interface CategoriesViewProps {
  categories: Category[];
  products?: Product[];
  onAddCategory: (c: Category) => void;
  onUpdateCategory: (c: Category) => void;
  onDeleteCategory: (id: string) => void;
}

export const CategoriesView: React.FC<CategoriesViewProps> = ({
  categories,
  products = [],
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory
}) => {
  const { addToast } = useNotifications();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&q=80&w=300',
    subCategoriesString: 'Sea Fish, Freshwater Fish, Fillets',
    isHidden: false
  });

  const handleOpenAddModal = () => {
    setEditingCategory(null);
    setFormData({
      name: '',
      code: '',
      image: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&q=80&w=300',
      subCategoriesString: '',
      isHidden: false
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (cat: Category) => {
    setEditingCategory(cat);
    setFormData({
      name: cat.name,
      code: cat.code,
      image: cat.image,
      subCategoriesString: cat.subCategories.join(', '),
      isHidden: cat.isHidden
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;

    const subs = formData.subCategoriesString
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    if (editingCategory) {
      onUpdateCategory({
        ...editingCategory,
        name: formData.name,
        code: formData.code || formData.name.toUpperCase().replace(/\s+/g, '_'),
        image: formData.image,
        subCategories: subs,
        isHidden: formData.isHidden
      });
      addToast(`Updated category: ${formData.name}`, 'success');
    } else {
      const newCat: Category = {
        id: `CAT-${Math.floor(100 + Math.random() * 900)}`,
        name: formData.name,
        code: formData.code || formData.name.toUpperCase().replace(/\s+/g, '_'),
        image: formData.image,
        subCategories: subs,
        itemCount: 0,
        isHidden: formData.isHidden,
        displayOrder: categories.length + 1
      };
      onAddCategory(newCat);
      addToast(`Created category: ${formData.name}`, 'success');
    }
    setIsModalOpen(false);
  };

  const handleToggleHide = (cat: Category) => {
    onUpdateCategory({ ...cat, isHidden: !cat.isHidden });
    addToast(`${cat.isHidden ? 'Unhid' : 'Hidden'} category: ${cat.name}`, 'info');
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Category Management
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Organize seafood categories (Fish, Prawns, Crab, Lobster, Shellfish, Dry Fish, Ready to Cook, Combos).
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E7180B] hover:bg-[#C51105] text-white text-xs font-bold shadow-md transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {categories.map((cat, idx) => (
          <div
            key={cat.id}
            className={`bg-white dark:bg-slate-800 rounded-2xl border ${
              cat.isHidden ? 'border-slate-300 dark:border-slate-700 opacity-60' : 'border-slate-100 dark:border-slate-700/60'
            } shadow-xs p-4 flex flex-col justify-between transition-all`}
          >
            <div>
              <div className="relative h-32 w-full rounded-xl overflow-hidden mb-3">
                <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-slate-900/80 text-white text-[10px] font-bold">
                  Order #{idx + 1}
                </span>
                {cat.isHidden && (
                  <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold">
                    Hidden
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between mb-1">
                <h3 className="font-bold text-slate-900 dark:text-white text-base">{cat.name}</h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                  {cat.code}
                </span>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-2">
                {products && products.length > 0 
                  ? products.filter(p => p.category?.toLowerCase() === cat.name.toLowerCase()).length 
                  : cat.itemCount} Active Products
              </p>

              <div className="flex flex-wrap gap-1 mt-2">
                {cat.subCategories.map((sub, sIdx) => (
                  <span
                    key={`${cat.id}-${sub}-${sIdx}`}
                    className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-[10px] font-medium"
                  >
                    {sub}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
              <button
                onClick={() => handleToggleHide(cat)}
                className="p-1.5 text-slate-500 hover:text-[#E7180B] rounded-lg transition-colors"
                title={cat.isHidden ? 'Show Category' : 'Hide Category'}
              >
                {cat.isHidden ? <EyeOff className="w-4 h-4 text-rose-500" /> : <Eye className="w-4 h-4 text-emerald-500" />}
              </button>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleOpenEditModal(cat)}
                  className="p-1.5 text-slate-500 hover:text-[#E7180B] rounded-lg transition-colors"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    onDeleteCategory(cat.id);
                    addToast(`Deleted ${cat.name}`, 'warning');
                  }}
                  className="p-1.5 text-slate-500 hover:text-rose-600 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCategory ? "Edit Category" : "Add New Category"}
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Category Name *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Shellfish"
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Category Code</label>
            <input
              type="text"
              value={formData.code}
              onChange={e => setFormData({ ...formData, code: e.target.value })}
              placeholder="e.g. SHELLFISH"
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white font-mono"
            />
          </div>

          <ImageUploader
            imageUrl={formData.image || ''}
            onChange={(url) => setFormData({ ...formData, image: url })}
          />

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Sub Categories (Comma separated)
            </label>
            <input
              type="text"
              value={formData.subCategoriesString}
              onChange={e => setFormData({ ...formData, subCategoriesString: e.target.value })}
              placeholder="e.g. Sea Crab, Live Mud Crab, Crab Meat"
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>

          <label className="flex items-center gap-2 cursor-pointer pt-2">
            <input
              type="checkbox"
              checked={formData.isHidden}
              onChange={e => setFormData({ ...formData, isHidden: e.target.checked })}
              className="rounded text-[#E7180B]"
            />
            <span className="font-semibold text-slate-700 dark:text-slate-300">Hide Category from Customer Storefront</span>
          </label>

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
              Save Category
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

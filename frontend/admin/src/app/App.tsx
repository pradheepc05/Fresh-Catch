import React, { useState, useEffect, useCallback } from 'react';
import { AuthProvider, useAuth } from '@client/hooks/AuthContext';
import { CustomerProvider } from '@client/hooks/CustomerContext';
import { NotificationProvider } from '@client/hooks/NotificationContext';
import { Header } from '@admin/layouts/Header';
import { Sidebar } from '@admin/layouts/Sidebar';
import { Lock } from 'lucide-react';
import { apiService } from '@fresh-catch/api-client/apiService';

import { AdminLoginView } from '@admin/features/auth/AdminLoginView';
import { DashboardView } from '@admin/features/dashboard/DashboardView';
import { ProductsView } from '@admin/features/products/ProductsView';
import { CategoriesView } from '@admin/features/products/CategoriesView';
import { InventoryView } from '@admin/features/inventory/InventoryView';
import { OrdersView } from '@admin/features/orders/OrdersView';
import { CustomersView } from '@admin/features/customers/CustomersView';
import { SuppliersView } from '@admin/features/suppliers/SuppliersView';
import { PaymentsView } from '@admin/features/payments/PaymentsView';
import { CouponsView } from '@admin/features/coupons/CouponsView';
import { ReviewsView } from '@admin/features/products/ReviewsView';
import { ReportsView } from '@admin/features/reports/ReportsView';
import { DailyReportView } from '@admin/features/reports/DailyReportView';
import { WeeklyReportView } from '@admin/features/reports/WeeklyReportView';
import { MonthlyReportView } from '@admin/features/reports/MonthlyReportView';
import { BestSellersView } from '@admin/features/dashboard/BestSellersView';
import { LowStockView } from '@admin/features/inventory/LowStockView';
import { WebsiteView } from '@admin/features/settings/WebsiteView';
import { NotificationsView } from '@admin/features/settings/NotificationsView';
import { SettingsView } from '@admin/features/settings/SettingsView';
import { SecurityView } from '@admin/features/settings/SecurityView';
import { SupervisorsView } from '@admin/features/supervisors/SupervisorsView';

import { Product, Category, InventoryItem, Order, Customer, Supplier, Coupon, Review, DeliveryStatus } from '@fresh-catch/shared/types';

const AdminMainLayout: React.FC = () => {
  const { isAuthenticated, isInitializing, logout, user } = useAuth();
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);

  const isAdmin = String(user?.role || '').toUpperCase() === 'ADMIN';

  const loadAllAdminData = useCallback(async () => {
    if (!isAuthenticated || !isAdmin) return;
    try {
      apiService.setScope('admin');
      const [prods, cats, invs, ords, custs, sups, coups, revs] = await Promise.all([
        apiService.getProducts().catch(() => []),
        apiService.getCategories().catch(() => []),
        apiService.getInventory().catch(() => []),
        apiService.getOrders().catch(() => []),
        apiService.getCustomers().catch(() => []),
        apiService.getSuppliers().catch(() => []),
        apiService.getCoupons().catch(() => []),
        apiService.getReviews().catch(() => []),
      ]);
      setProducts(prods);
      setCategories(cats);
      setInventory(invs);
      setOrders(ords);
      setCustomers(custs);
      setSuppliers(sups);
      setCoupons(coups);
      setReviews(revs);
    } catch (err) {
      console.error('Failed to fetch backend data for Admin Panel:', err);
    }
  }, [isAuthenticated, isAdmin]);

  useEffect(() => {
    void loadAllAdminData();
  }, [loadAllAdminData]);

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-300 text-xs font-bold">
        Verifying Admin session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AdminLoginView />;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center space-y-5 text-white shadow-2xl">
          <div className="w-14 h-14 bg-rose-500/20 text-rose-400 rounded-2xl flex items-center justify-center mx-auto border border-rose-500/30">
            <Lock className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-black">ADMIN Access Only</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              This application (port 1000) is strictly restricted to <strong className="text-rose-400">ADMIN</strong> accounts.
            </p>
          </div>
          <button
            onClick={logout}
            className="w-full py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-all cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  const handleAddProduct = async (newProd: Product) => {
    const created = await apiService.createProduct(newProd);
    setProducts((prev) => [created, ...prev]);
    await loadAllAdminData();
  };
  const handleUpdateProduct = async (updatedProd: Product) => {
    const updated = await apiService.updateProduct(updatedProd);
    setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    await loadAllAdminData();
  };
  const handleDeleteProduct = async (id: string) => {
    await apiService.deleteProduct(id);
    setProducts((prev) => prev.filter((p) => p.id !== id));
    await loadAllAdminData();
  };

  const handleAddCategory = async (c: Category) => {
    const created = await apiService.createCategory(c);
    setCategories((prev) => [...prev, created]);
    await loadAllAdminData();
  };
  const handleUpdateCategory = async (c: Category) => {
    const updated = await apiService.updateCategory(c);
    setCategories((prev) => prev.map((cat) => (cat.id === updated.id ? updated : cat)));
    await loadAllAdminData();
  };
  const handleDeleteCategory = async (id: string) => {
    await apiService.deleteCategory(id);
    setCategories((prev) => prev.filter((cat) => cat.id !== id));
    await loadAllAdminData();
  };

  const handleUpdateStock = async (inventoryId: string, newAvailable: number, reason: string) => {
    const updated = await apiService.updateInventoryStock(inventoryId, newAvailable, reason);
    setInventory((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
    await loadAllAdminData();
  };

  const handleUpdateOrderStatus = async (orderId: string, status: DeliveryStatus, assignedStaff?: string) => {
    const updated = await apiService.updateOrderStatus(orderId, status, assignedStaff);
    setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
    await loadAllAdminData();
  };

  const handleToggleCustomerBlock = async (id: string) => {
    const updated = await apiService.toggleCustomerBlock(id);
    setCustomers((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    await loadAllAdminData();
  };

  const handleAddSupplier = async (s: Supplier) => {
    const created = await apiService.createSupplier(s);
    setSuppliers((prev) => [created, ...prev]);
    await loadAllAdminData();
  };
  const handleUpdateSupplier = async (s: Supplier) => {
    const updated = await apiService.updateSupplier(s);
    setSuppliers((prev) => prev.map((sup) => (sup.id === updated.id ? updated : sup)));
    await loadAllAdminData();
  };
  const handleDeleteSupplier = async (id: string) => {
    await apiService.deleteSupplier(id);
    setSuppliers((prev) => prev.filter((sup) => sup.id !== id));
    await loadAllAdminData();
  };

  const handleAddCoupon = async (c: Coupon) => {
    const created = await apiService.createCoupon(c);
    setCoupons((prev) => [created, ...prev]);
    await loadAllAdminData();
  };
  const handleDeleteCoupon = async (id: string) => {
    await apiService.deleteCoupon(id);
    setCoupons((prev) => prev.filter((c) => c.id !== id));
    await loadAllAdminData();
  };

  const handleUpdateReviewStatus = async (id: string, status: 'Approved' | 'Pending' | 'Rejected' | 'Spam', reply?: string) => {
    const updated = await apiService.updateReviewStatus(id, status, reply);
    setReviews((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
    await loadAllAdminData();
  };
  const handleDeleteReview = async (id: string) => {
    await apiService.deleteReview(id);
    setReviews((prev) => prev.filter((r) => r.id !== id));
    await loadAllAdminData();
  };

  const handleRestockProduct = async (productId: string, addQty: number) => {
    await apiService.restockProduct(productId, addQty);
    await loadAllAdminData();
  };

  return (
    <div className="h-screen bg-[#F4F7F6] dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-sans flex flex-col overflow-hidden transition-colors">
      <Header
        onNavigate={setActiveTab}
        onOpenQuickAddProduct={() => setActiveTab('products')}
      />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar currentView={activeTab} onNavigate={setActiveTab} />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {activeTab === 'dashboard' && <DashboardView products={products} orders={orders} inventory={inventory} customers={customers} onNavigate={setActiveTab} />}
            {activeTab === 'products' && <ProductsView products={products} categories={categories} onAddProduct={handleAddProduct} onUpdateProduct={handleUpdateProduct} onDeleteProduct={handleDeleteProduct} />}
            {activeTab === 'categories' && <CategoriesView categories={categories} products={products} onAddCategory={handleAddCategory} onUpdateCategory={handleUpdateCategory} onDeleteCategory={handleDeleteCategory} />}
            {activeTab === 'inventory' && <InventoryView inventory={inventory} onUpdateStock={handleUpdateStock} />}
            {activeTab === 'orders' && <OrdersView orders={orders} onUpdateOrderStatus={handleUpdateOrderStatus} />}
            {activeTab === 'customers' && <CustomersView customers={customers} onToggleBlock={handleToggleCustomerBlock} />}
            {activeTab === 'suppliers' && <SuppliersView suppliers={suppliers} onAddSupplier={handleAddSupplier} onUpdateSupplier={handleUpdateSupplier} onDeleteSupplier={handleDeleteSupplier} />}
            {activeTab === 'payments' && <PaymentsView />}
            {activeTab === 'coupons' && <CouponsView coupons={coupons} onAddCoupon={handleAddCoupon} onDeleteCoupon={handleDeleteCoupon} />}
            {activeTab === 'reviews' && <ReviewsView reviews={reviews} onUpdateReviewStatus={handleUpdateReviewStatus} onDeleteReview={handleDeleteReview} />}
            {activeTab === 'reports' && <ReportsView />}
            {activeTab === 'daily_report' && <DailyReportView />}
            {activeTab === 'weekly_report' && <WeeklyReportView />}
            {activeTab === 'monthly_report' && <MonthlyReportView />}
            {activeTab === 'best_sellers' && <BestSellersView products={products} onNavigate={setActiveTab} />}
            {activeTab === 'low_stock' && <LowStockView products={products} onRestock={handleRestockProduct} />}
            {activeTab === 'website' && <WebsiteView />}
            {activeTab === 'notifications' && <NotificationsView />}
            {activeTab === 'settings' && <SettingsView />}
            {activeTab === 'security' && <SecurityView />}
            {activeTab === 'supervisors' && <SupervisorsView />}
          </div>
        </main>
      </div>
    </div>
  );
};

export const AdminApp: React.FC = () => {
  return (
    <AuthProvider scope="admin" allowedRoles={['ADMIN']}>
      <NotificationProvider>
        <CustomerProvider>
          <AdminMainLayout />
        </CustomerProvider>
      </NotificationProvider>
    </AuthProvider>
  );
};

export default AdminApp;

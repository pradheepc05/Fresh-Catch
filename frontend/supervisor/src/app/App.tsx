import React, { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard,
  ShoppingBag,
  Truck,
  Warehouse,
  BarChart3,
  LogOut,
  Lock,
  Mail,
  ShieldCheck,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Sun,
  Moon,
} from 'lucide-react';
import { AuthProvider, useAuth } from '@client/hooks/AuthContext';
import { NotificationProvider } from '@client/hooks/NotificationContext';
import { apiService } from '@fresh-catch/api-client/apiService';
import type { Order, InventoryItem, DeliveryStatus } from '@fresh-catch/shared/types';
import { DeliveriesView } from '@supervisor/features/deliveries/DeliveriesView';
import { OrdersView } from '@admin/features/orders/OrdersView';
import { InventoryView } from '@admin/features/inventory/InventoryView';

const IS_DEV = Boolean((import.meta as any).env?.DEV);

const SupervisorLoginView: React.FC = () => {
  const { setUserAndToken } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!email.trim() || !password.trim()) {
      setErrorMessage('Please enter both Supervisor email and password.');
      return;
    }

    setIsLoading(true);
    try {
      apiService.setScope('supervisor');
      const res = await apiService.supervisorLogin({ email: email.trim(), password });
      if (res.success && res.user && String(res.user.role).toUpperCase() === 'SUPERVISOR') {
        setSuccessMessage('Authenticated as SUPERVISOR. Opening operations hub...');
        setUserAndToken(res.user, res.token, res.refreshToken);
      } else {
        setErrorMessage('Access denied. This portal is restricted strictly to SUPERVISOR accounts.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Authentication failed. Verify your Supervisor credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-950 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(0,151,167,0.28),rgba(255,255,255,0))] p-4">
      <div className="w-full max-w-md bg-slate-900/95 backdrop-blur-xl border border-slate-800 rounded-3xl p-7 sm:p-8 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-white p-1 shadow-lg shadow-[#0097A7]/25 overflow-hidden">
            <img
              src="/fresh-catch-logo.webp"
              alt="Fresh Catch Seafood"
              className="w-full h-full object-contain"
            />
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white">
            FRESH CATCH <span className="text-[#26C6DA]">SUPERVISOR</span>
          </h1>
          <p className="text-xs font-semibold text-slate-400">
            Operations, Dispatch & Inventory Hub • Port 3000
          </p>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-[10px] font-black uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" />
            SUPERVISOR Role Required
          </span>
        </div>

        {errorMessage && (
          <div className="bg-rose-950/80 border border-rose-500/50 p-3 rounded-2xl flex items-start gap-2.5 text-xs text-rose-200">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="bg-emerald-950/80 border border-emerald-500/50 p-3 rounded-2xl flex items-center gap-2.5 text-xs text-emerald-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-300 mb-1.5">Supervisor Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="supervisor@freshcatch.com"
                autoComplete="username"
                className="w-full pl-9 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0097A7]/60 font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-300 mb-1.5">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                className="w-full pl-9 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0097A7]/60 font-medium"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 rounded-xl bg-[#0097A7] hover:bg-[#00838F] text-white font-extrabold text-xs shadow-lg shadow-[#0097A7]/30 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Verifying Supervisor Credentials...</span>
              </>
            ) : (
              <>
                <span>Sign In to Supervisor Hub</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {IS_DEV && (
          <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-3.5 text-[11px] space-y-1.5">
            <p className="font-black text-cyan-400 uppercase tracking-wider text-[10px]">
              Local Development Demo Credentials
            </p>
            <p className="text-slate-300 font-mono">Email: supervisor@freshcatch.com</p>
            <p className="text-slate-300 font-mono">Password: configured in backend .env (DEMO_SUPERVISOR_PASSWORD)</p>
            <button
              type="button"
              onClick={() => setEmail('supervisor@freshcatch.com')}
              className="text-[10px] font-bold text-cyan-300 hover:underline cursor-pointer pt-0.5"
            >
              Fill demo email
            </button>
          </div>
        )}

        <p className="text-center text-[10px] text-slate-500 font-mono">
          Audience: fresh-catch-supervisor • scrypt • Role-Enforced JWT
        </p>
      </div>
    </div>
  );
};

type SupervisorTab = 'dashboard' | 'orders' | 'deliveries' | 'inventory' | 'reports';

const SupervisorMainLayout: React.FC = () => {
  const { user, isAuthenticated, isInitializing, logout, theme, toggleTheme } = useAuth();
  const [activeTab, setActiveTab] = useState<SupervisorTab>('dashboard');
  const [orders, setOrders] = useState<Order[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [invReport, setInvReport] = useState<any>(null);

  const isSupervisor = String(user?.role || '').toUpperCase() === 'SUPERVISOR';

  const loadData = useCallback(async () => {
    if (!isAuthenticated || !isSupervisor) return;
    try {
      apiService.setScope('supervisor');
      const [ords, invs, st, rep] = await Promise.all([
        apiService.getOrders().catch(() => []),
        apiService.getInventory().catch(() => []),
        apiService.getDashboardStats().catch(() => null),
        apiService.getInventoryReport().catch(() => null),
      ]);
      setOrders(ords);
      setInventory(invs);
      setStats(st);
      setInvReport(rep);
    } catch (err) {
      console.error('Failed to load supervisor operational data:', err);
    }
  }, [isAuthenticated, isSupervisor]);

  useEffect(() => {
    void loadData();
  }, [loadData, activeTab]);

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-300 text-xs font-bold">
        Verifying Supervisor session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <SupervisorLoginView />;
  }

  if (!isSupervisor) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center space-y-5 text-white shadow-2xl">
          <div className="w-14 h-14 bg-cyan-500/20 text-cyan-400 rounded-2xl flex items-center justify-center mx-auto border border-cyan-500/30">
            <Lock className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-black">SUPERVISOR Access Only</h2>
            <p className="text-xs text-slate-400">
              This portal (port 3000) is strictly restricted to <strong className="text-cyan-400">SUPERVISOR</strong> accounts.
            </p>
          </div>
          <button
            onClick={logout}
            className="w-full py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  const handleUpdateOrderStatus = async (orderId: string, status: DeliveryStatus, assignedStaff?: string) => {
    await apiService.updateOrderStatus(orderId, status, assignedStaff);
    await loadData();
  };

  const handleUpdateStock = async (inventoryId: string, newAvailable: number, reason: string) => {
    await apiService.updateInventoryStock(inventoryId, newAvailable, reason);
    await loadData();
  };

  const navItems: Array<{ id: SupervisorTab; label: string; icon: React.ComponentType<any> }> = [
    { id: 'dashboard', label: 'Operations Dashboard', icon: LayoutDashboard },
    { id: 'orders', label: 'Customer Orders', icon: ShoppingBag },
    { id: 'deliveries', label: 'Harbour Deliveries', icon: Truck },
    { id: 'inventory', label: 'Inventory Stock', icon: Warehouse },
    { id: 'reports', label: 'Operational Reports', icon: BarChart3 },
  ];

  const pendingOrders = orders.filter((o) =>
    ['New', 'Confirmed', 'Preparing', 'Packed', 'Ready to Ship', 'Shipped'].includes(o.deliveryStatus),
  ).length;
  const lowStockCount = inventory.filter((i) => i.status === 'Low' || i.status === 'Critical').length;

  return (
    <div className="h-screen bg-[#F4F7F6] dark:bg-slate-900 text-slate-800 dark:text-slate-100 font-sans flex flex-col overflow-hidden">
      <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white p-0.5 flex items-center justify-center shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden shrink-0">
            <img
              src="/fresh-catch-logo.webp"
              alt="Fresh Catch Seafood"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <p className="font-black text-sm tracking-tight text-slate-900 dark:text-white leading-none">
              FRESH CATCH <span className="text-[#0097A7]">SUPERVISOR</span>
            </p>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">
              Operations Console • Port 3000
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
            title="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>
          <div className="text-right hidden sm:block">
            <p className="text-xs font-bold text-slate-900 dark:text-white">{user?.name}</p>
            <p className="text-[10px] font-black text-[#0097A7] uppercase">SUPERVISOR</p>
          </div>
          <button
            onClick={logout}
            className="px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:bg-rose-100 dark:hover:bg-rose-950"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-4 flex flex-col gap-1.5 shrink-0">
          <p className="px-3 text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">
            Permitted Operations
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#0097A7] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
          <div className="mt-auto p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-500 dark:text-slate-400">
            Admin-only settings, supervisor management, and customer accounts are restricted.
          </div>
        </aside>

        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                    Supervisor Operations Dashboard
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Process incoming seafood orders, manage cold-store stock, and track harbour dispatch.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700">
                    <p className="text-[11px] font-bold text-slate-500 uppercase">Total Orders</p>
                    <p className="text-3xl font-black text-slate-900 dark:text-white mt-1">{orders.length}</p>
                  </div>
                  <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700">
                    <p className="text-[11px] font-bold text-amber-500 uppercase">Pending Dispatch</p>
                    <p className="text-3xl font-black text-amber-500 mt-1">{pendingOrders}</p>
                  </div>
                  <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700">
                    <p className="text-[11px] font-bold text-cyan-500 uppercase">Delivered Orders</p>
                    <p className="text-3xl font-black text-cyan-500 mt-1">
                      {stats?.deliveredOrders ?? orders.filter((o) => o.deliveryStatus === 'Delivered').length}
                    </p>
                  </div>
                  <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700">
                    <p className="text-[11px] font-bold text-rose-500 uppercase">Low Stock Alerts</p>
                    <p className="text-3xl font-black text-rose-500 mt-1">{lowStockCount}</p>
                  </div>
                </div>

                <DeliveriesView orders={orders.slice(0, 6)} onUpdateStatus={handleUpdateOrderStatus} />
              </div>
            )}

            {activeTab === 'orders' && (
              <OrdersView orders={orders} onUpdateOrderStatus={handleUpdateOrderStatus} />
            )}

            {activeTab === 'deliveries' && (
              <DeliveriesView orders={orders} onUpdateStatus={handleUpdateOrderStatus} />
            )}

            {activeTab === 'inventory' && (
              <InventoryView inventory={inventory} onUpdateStock={handleUpdateStock} />
            )}

            {activeTab === 'reports' && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                    Operational Inventory Report
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Scoped operational summary (financial P&L reports are Admin-only).
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700">
                    <p className="text-[11px] font-bold text-slate-500 uppercase">Total Batches</p>
                    <p className="text-2xl font-black mt-1">{invReport?.totalBatches ?? inventory.length}</p>
                  </div>
                  <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700">
                    <p className="text-[11px] font-bold text-amber-500 uppercase">Low Stock Batches</p>
                    <p className="text-2xl font-black text-amber-500 mt-1">{invReport?.lowStockBatches ?? lowStockCount}</p>
                  </div>
                  <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700">
                    <p className="text-[11px] font-bold text-rose-500 uppercase">Expiring Soon</p>
                    <p className="text-2xl font-black text-rose-500 mt-1">{invReport?.expiringBatches ?? 0}</p>
                  </div>
                  <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700">
                    <p className="text-[11px] font-bold text-cyan-500 uppercase">Stock Movements</p>
                    <p className="text-2xl font-black text-cyan-500 mt-1">{invReport?.movementsCount ?? 0}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export const SupervisorApp: React.FC = () => {
  return (
    <AuthProvider scope="supervisor" allowedRoles={['SUPERVISOR']}>
      <NotificationProvider>
        <SupervisorMainLayout />
      </NotificationProvider>
    </AuthProvider>
  );
};

export default SupervisorApp;

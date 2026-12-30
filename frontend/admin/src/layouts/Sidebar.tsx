import React from 'react';
import {
  LayoutDashboard,
  Package,
  Boxes,
  Warehouse,
  ShoppingBag,
  Users,
  Truck,
  CreditCard,
  Ticket,
  Star,
  BarChart3,
  Globe,
  Bell,
  Settings,
  ShieldCheck,
  LogOut,
  CalendarDays,
  CalendarRange,
  TrendingUp,
  AlertTriangle,
  FileCheck2,
  Lock,
  UserCheck
} from 'lucide-react';
import { useAuth } from '@client/hooks/AuthContext';
import { useNotifications } from '@client/hooks/NotificationContext';
import { SupervisorModule } from '@fresh-catch/shared/types';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  onSwitchToCustomer?: () => void;
  pendingOrdersCount?: number;
  lowStockCount?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onNavigate,
  onSwitchToCustomer,
  pendingOrdersCount = 1,
  lowStockCount = 2
}) => {
  const { logout, role, activeSupervisor, hasModulePermission } = useAuth();
  const { addNotification } = useNotifications();

  const menuSections: { group: string; items: { id: string; label: string; icon: any; moduleKey?: SupervisorModule; badge?: string | number; badgeColor?: string }[] }[] = [
    {
      group: "MAIN OVERVIEW",
      items: [
        { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, moduleKey: 'dashboard' },
        { id: "daily_report", label: "Daily Report", icon: CalendarDays, moduleKey: 'reports' },
        { id: "weekly_report", label: "Weekly Report", icon: CalendarRange, moduleKey: 'reports' },
        { id: "monthly_report", label: "Monthly Report", icon: TrendingUp, moduleKey: 'reports' },
        { id: "best_sellers", label: "Best Sellers", icon: FileCheck2, moduleKey: 'products' },
      ]
    },
    {
      group: "CATALOG & STOCK",
      items: [
        { id: "products", label: "Products", icon: Package, moduleKey: 'products' },
        { id: "categories", label: "Categories", icon: Boxes, moduleKey: 'categories' },
        { id: "inventory", label: "Inventory", icon: Warehouse, moduleKey: 'inventory', badge: lowStockCount, badgeColor: "bg-amber-500" },
        { id: "low_stock", label: "Low Stock Alert", icon: AlertTriangle, moduleKey: 'inventory', badge: lowStockCount > 0 ? "ACTION" : undefined, badgeColor: "bg-rose-500" },
      ]
    },
    {
      group: "OPERATIONS",
      items: [
        { id: "orders", label: "Orders", icon: ShoppingBag, moduleKey: 'orders', badge: pendingOrdersCount, badgeColor: "bg-[#E7180B]" },
        { id: "customers", label: "Customers", icon: Users, moduleKey: 'customers' },
        { id: "suppliers", label: "Suppliers", icon: Truck, moduleKey: 'suppliers' },
        { id: "payments", label: "Payments", icon: CreditCard, moduleKey: 'payments' },
        { id: "coupons", label: "Offers & Coupons", icon: Ticket, moduleKey: 'coupons' },
      ]
    },
    {
      group: "MARKETING & REVIEWS",
      items: [
        { id: "reviews", label: "Product Reviews", icon: Star, moduleKey: 'reviews' },
        { id: "website", label: "Website CMS", icon: Globe, moduleKey: 'website' },
      ]
    },
    {
      group: "ANALYTICS & STAFF",
      items: [
        { id: "supervisors", label: "Supervisors & Permissions", icon: UserCheck },
        { id: "reports", label: "Reports & Analytics", icon: BarChart3, moduleKey: 'reports' },
        { id: "notifications", label: "Notifications", icon: Bell, moduleKey: 'notifications' },
        { id: "settings", label: "Settings", icon: Settings, moduleKey: 'settings' },
      ]
    }
  ];

  return (
    <aside className="w-64 bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800 text-slate-800 dark:text-slate-100 flex flex-col shrink-0 select-none shadow-sm">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 bg-white rounded-xl p-0.5 flex items-center justify-center shadow-md shadow-emerald-600/15 border border-slate-200 dark:border-slate-700 shrink-0 overflow-hidden">
            <img
              src="/fresh-catch-logo.webp"
              alt="Fresh Catch Seafood"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <span className="font-extrabold text-lg tracking-tight text-slate-900 dark:text-white block leading-tight">FRESH CATCH</span>
            <span className="text-[10px] text-[#E7180B] dark:text-red-400 uppercase font-extrabold tracking-wider">
              ADMIN PORTAL
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto py-4 space-y-5 scrollbar-thin scrollbar-thumb-slate-200">
        {menuSections.map(section => (
          <div key={section.group}>
            <p className="px-5 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-1.5">
              {section.group}
            </p>
            <div className="space-y-0.5">
              {section.items.map(item => {
                const Icon = item.icon;
                const isActive = currentView === item.id;
                const isAllowed = !item.moduleKey || hasModulePermission(item.moduleKey);

                const handleItemClick = () => {
                  if (item.id === 'client_page') {
                    if (onSwitchToCustomer) onSwitchToCustomer();
                    return;
                  }
                  if (!isAllowed) {
                    addNotification({
                      title: 'Module Access Restricted 🔒',
                      message: `Your supervisor account (${activeSupervisor?.name || 'Supervisor'}) does not have permission to access ${item.label}.`,
                      type: 'Alert'
                    });
                  }
                  onNavigate(item.id);
                };

                return (
                  <button
                    key={item.id}
                    onClick={handleItemClick}
                    className={`w-full flex items-center justify-between px-5 py-2.5 text-xs transition-all duration-150 cursor-pointer ${
                      isActive
                        ? 'bg-[#E7180B]/10 border-l-4 border-[#E7180B] text-[#E7180B] font-bold'
                        : isAllowed 
                          ? 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/70 dark:hover:bg-slate-800/60 font-medium hover:text-slate-900 dark:hover:text-white'
                          : 'text-slate-400 dark:text-slate-600 bg-slate-50/50 dark:bg-slate-900/30 opacity-70 hover:opacity-100 hover:bg-amber-50/40 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-[#E7180B]' : isAllowed ? 'text-slate-400 dark:text-slate-400' : 'text-slate-400'
                      }`} />
                      <span>{item.label}</span>
                    </div>

                    <div className="flex items-center gap-1">
                      {!isAllowed && (
                        <Lock className="w-3 h-3 text-amber-500" title="Permission Restricted by Manager" />
                      )}

                      {item.badge !== undefined && isAllowed && (
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold text-white shadow-xs ${item.badgeColor || 'bg-[#E7180B]'}`}>
                          {item.badge}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Footer Logout */}
      <div className="p-4 mt-auto border-t border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/40">
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-200/60 dark:bg-slate-800/80 hover:bg-red-50 dark:hover:bg-red-950/40 text-slate-700 dark:text-slate-300 hover:text-[#E7180B] text-xs font-bold transition-all"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout Session</span>
        </button>
      </div>
    </aside>
  );
};


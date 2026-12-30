import React, { useState } from 'react';
import { 
  Search, 
  Sun, 
  Moon, 
  Bell, 
  User as UserIcon, 
  ShieldCheck, 
  LogOut, 
  Check, 
  PlusCircle, 
  FileSpreadsheet,
  Fish,
  Store
} from 'lucide-react';
import { useAuth } from '@client/hooks/AuthContext';
import { useNotifications } from '@client/hooks/NotificationContext';
import { AdminRole } from '@fresh-catch/shared/types';

interface HeaderProps {
  onNavigate: (view: string) => void;
  onOpenQuickAddProduct: () => void;
  onSwitchToCustomer?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onNavigate, onOpenQuickAddProduct, onSwitchToCustomer }) => {
  const { user, role, theme, toggleTheme, switchRole, logout } = useAuth();
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();

  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showNotifDrawer, setShowNotifDrawer] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const rolesList: AdminRole[] = [
    'Manager',
    'Supervisor'
  ];

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-4 md:px-6 flex items-center justify-between transition-colors shrink-0">
      {/* Left: Brand / Quick Search */}
      <div className="flex items-center gap-4 flex-1 max-w-lg">
        <div className="relative w-full max-w-xs md:max-w-md hidden sm:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search orders, SKU, customers, products..."
            className="w-full pl-9 pr-4 py-1.5 text-xs rounded-xl bg-slate-100 dark:bg-slate-800 border-none text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#E7180B]/50"
          />
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Quick Actions */}
        <button
          onClick={onOpenQuickAddProduct}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-[#E7180B] hover:bg-[#C51105] text-white shadow-xs transition-colors"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Add Product</span>
        </button>

        <button
          onClick={() => onNavigate('daily_report')}
          className="hidden md:flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors"
        >
          <FileSpreadsheet className="w-3.5 h-3.5 text-[#E7180B]" />
          <span>Daily P&L Report</span>
        </button>

          {onSwitchToCustomer && null}



        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          title="Toggle Dark / Light Mode"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifDrawer(!showNotifDrawer)}
            className="relative p-2 rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#E7180B] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifDrawer && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-700 overflow-hidden z-50">
              <div className="flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-100 dark:border-slate-700">
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  Notifications ({unreadCount} new)
                </span>
                <button
                  onClick={markAllAsRead}
                  className="text-[11px] text-[#E7180B] font-semibold hover:underline"
                >
                  Mark all read
                </button>
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-700/60">
                {notifications.length === 0 ? (
                  <p className="p-4 text-xs text-slate-400 text-center">No notifications</p>
                ) : (
                  notifications.map(n => (
                    <div
                      key={n.id}
                      onClick={() => markAsRead(n.id)}
                      className={`p-3 text-xs hover:bg-slate-50 dark:hover:bg-slate-700/40 cursor-pointer transition-colors ${
                        !n.read ? 'bg-red-50/40 dark:bg-red-950/20' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between font-bold text-slate-900 dark:text-slate-100">
                        <span>{n.title}</span>
                        <span className="text-[10px] font-normal text-slate-400">
                          {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="mt-1 text-slate-600 dark:text-slate-300 text-[11px] leading-relaxed">
                        {n.message}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile & Session Switcher */}
        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2 pl-2 pr-1.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            <img
              src={user?.avatar}
              alt={user?.name}
              className="w-7 h-7 rounded-full object-cover ring-2 ring-[#E7180B]/30"
            />
            <div className="text-left hidden lg:block leading-tight">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                {user?.name}
              </span>
              <span className="text-[10px] text-[#E7180B] dark:text-red-400 font-extrabold uppercase">
                ADMIN
              </span>
            </div>
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-100 dark:border-slate-700 py-2 z-50">
              <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-700">
                <p className="text-xs font-bold text-slate-900 dark:text-white">{user?.name}</p>
                <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
                <span className="mt-1 inline-block px-2 py-0.5 text-[10px] font-bold rounded-full bg-red-100 dark:bg-red-900/50 text-[#E7180B] dark:text-red-300">
                  {String(role || '').toUpperCase() === 'ADMIN' || role === 'Manager' ? 'Master Administrator' : `Supervisor (${user?.department || 'Operations'})`}
                </span>
              </div>

              {(String(role || '').toUpperCase() === 'ADMIN' || role === 'Manager') && (
                <>
                  <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-700">
                    <p className="text-[10px] font-extrabold uppercase text-slate-400 mb-1.5">
                      Quick Session Switch
                    </p>
                    <div className="space-y-1">
                      <button
                        onClick={() => {
                          switchRole('Manager');
                          setShowProfileMenu(false);
                        }}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center justify-between cursor-pointer ${
                          String(role || '').toUpperCase() === 'ADMIN' || role === 'Manager'
                            ? 'bg-[#E7180B] text-white'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                        }`}
                      >
                        <span>{user?.name || 'Admin'} (Master Admin)</span>
                        {(String(role || '').toUpperCase() === 'ADMIN' || role === 'Manager') && <Check className="w-3.5 h-3.5" />}
                      </button>
                      
                      <button
                        onClick={() => {
                          onNavigate('supervisors');
                          setShowProfileMenu(false);
                        }}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-[#E7180B] font-bold hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center justify-between cursor-pointer"
                      >
                        <span>Manage Supervisors...</span>
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      onNavigate('supervisors');
                      setShowProfileMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#E7180B]" />
                    <span>Supervisors & Permissions</span>
                  </button>
                </>
              )}

              <div className="border-t border-slate-100 dark:border-slate-700 my-1"></div>

              <button
                onClick={logout}
                className="w-full flex items-center gap-2 px-4 py-2.5 text-xs text-rose-600 dark:text-rose-400 font-bold hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout Session</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

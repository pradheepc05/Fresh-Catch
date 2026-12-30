import React, { useState } from 'react';
import { 
  ShieldCheck, 
  UserPlus, 
  Users, 
  Lock, 
  CheckCircle2, 
  XCircle, 
  Edit3, 
  Trash2, 
  KeyRound, 
  Search, 
  Filter, 
  LogIn, 
  Sparkles,
  Layers,
  Crown,
  Check,
  UserCheck,
  Building2,
  Clock,
  ChevronRight,
  ShieldAlert
} from 'lucide-react';
import { useAuth } from '@client/hooks/AuthContext';
import { Supervisor, SupervisorModule } from '@fresh-catch/shared/types';
import { Modal } from '@admin/components/Modal';
import { useNotifications } from '@client/hooks/NotificationContext';

const MODULE_DEFINITIONS: { id: SupervisorModule; name: string; icon: string; description: string }[] = [
  { id: 'dashboard', name: 'Dashboard Overview', icon: 'LayoutDashboard', description: 'Real-time sales, order stats & operational overview' },
  { id: 'products', name: 'Products & Pricing', icon: 'Fish', description: 'Add/Edit seafood catalog, prices & stock levels' },
  { id: 'categories', name: 'Categories & Subcategories', icon: 'Boxes', description: 'Manage fish, prawn, crab category hierarchy' },
  { id: 'inventory', name: 'Inventory & Cold Storage', icon: 'Warehouse', description: 'Harbor batch receipts, stock-in/out & thresholds' },
  { id: 'orders', name: 'Orders & Dispatch', icon: 'ShoppingBag', description: 'Process customer orders, print invoices & assign riders' },
  { id: 'customers', name: 'Customer Directory & CRM', icon: 'Users', description: 'Customer profiles, block/unblock & order history' },
  { id: 'suppliers', name: 'Harbor Suppliers', icon: 'Truck', description: 'Manage fishermen vendors & outstanding ledger' },
  { id: 'payments', name: 'Payment Transactions', icon: 'CreditCard', description: 'UPI, Razorpay, COD reconciliation & refunds' },
  { id: 'coupons', name: 'Coupons & Combos', icon: 'Tag', description: 'Create discount codes & festival offers' },
  { id: 'reviews', name: 'Customer Reviews & CMS', icon: 'Star', description: 'Approve ratings, reply & manage web banners' },
  { id: 'reports', name: 'Reports & Analytics', icon: 'BarChart3', description: 'Daily/weekly revenue, margin & P&L statements' },
  { id: 'website', name: 'Website CMS & FAQs', icon: 'Globe', description: 'Edit homepage banners, announcement tickers' },
  { id: 'notifications', name: 'System Notifications', icon: 'Bell', description: 'Low-stock triggers & emergency customer alerts' },
  { id: 'settings', name: 'System & API Settings', icon: 'Settings', description: 'Store configs, tax %, Razorpay API credentials' }
];

export const SupervisorsView: React.FC = () => {
  const { 
    user, 
    role, 
    supervisors, 
    activeSupervisor, 
    addSupervisor, 
    updateSupervisor, 
    deleteSupervisor, 
    switchSupervisorSession,
    switchRole 
  } = useAuth();

  const { addNotification } = useNotifications();
  const isAdminRole = String(role || '').toUpperCase() === 'ADMIN' || role === 'Manager';

  const [searchQuery, setSearchQuery] = useState('');
  const [filterShift, setFilterShift] = useState('All');
  
  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingSupervisor, setEditingSupervisor] = useState<Supervisor | null>(null);

  // Form state for creating/editing supervisor
  const [formData, setFormData] = useState<{
    name: string;
    email: string;
    phone: string;
    shift: string;
    status: 'Active' | 'Inactive' | 'On Leave';
    pinCode: string;
    permissions: SupervisorModule[];
  }>({
    name: '',
    email: '',
    phone: '',
    shift: 'Morning Harbor Shift (06:00 AM - 02:00 PM)',
    status: 'Active',
    pinCode: '1234',
    permissions: ['dashboard', 'products', 'inventory', 'orders']
  });

  const handleOpenAddModal = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      shift: 'Morning Harbor Shift (06:00 AM - 02:00 PM)',
      status: 'Active',
      pinCode: Math.floor(1000 + Math.random() * 9000).toString(),
      permissions: ['dashboard', 'products', 'inventory', 'orders']
    });
    setEditingSupervisor(null);
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = (sup: Supervisor) => {
    setEditingSupervisor(sup);
    setFormData({
      name: sup.name,
      email: sup.email,
      phone: sup.phone,
      shift: sup.shift,
      status: sup.status,
      pinCode: sup.pinCode || '1234',
      permissions: [...sup.permissions]
    });
    setIsAddModalOpen(true);
  };

  const handleToggleModulePermission = (mod: SupervisorModule) => {
    setFormData(prev => {
      const exists = prev.permissions.includes(mod);
      if (exists) {
        return { ...prev, permissions: prev.permissions.filter(m => m !== mod) };
      } else {
        return { ...prev, permissions: [...prev.permissions, mod] };
      }
    });
  };

  const handleApplyPreset = (preset: 'all' | 'inventory' | 'fulfillment' | 'analytics') => {
    if (preset === 'all') {
      setFormData(prev => ({
        ...prev,
        permissions: MODULE_DEFINITIONS.map(m => m.id)
      }));
    } else if (preset === 'inventory') {
      setFormData(prev => ({
        ...prev,
        permissions: ['dashboard', 'products', 'categories', 'inventory', 'suppliers']
      }));
    } else if (preset === 'fulfillment') {
      setFormData(prev => ({
        ...prev,
        permissions: ['dashboard', 'orders', 'customers', 'notifications', 'reviews']
      }));
    } else if (preset === 'analytics') {
      setFormData(prev => ({
        ...prev,
        permissions: ['dashboard', 'reports', 'notifications', 'settings']
      }));
    }
  };

  const handleSubmitSupervisor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email) {
      alert('Please fill out Name and Email');
      return;
    }

    if (editingSupervisor) {
      updateSupervisor({
        ...editingSupervisor,
        ...formData
      });
      addNotification({
        title: 'Supervisor Updated',
        message: `Updated permissions and details for ${formData.name}.`,
        type: 'System'
      });
    } else {
      const created = addSupervisor(formData);
      addNotification({
        title: 'New Supervisor Added',
        message: `Supervisor ${created.name} (${created.id}) created successfully with ${formData.permissions.length} module permissions.`,
        type: 'System'
      });
    }

    setIsAddModalOpen(false);
  };

  const handleDelete = (sup: Supervisor) => {
    if (confirm(`Are you sure you want to remove Supervisor ${sup.name}?`)) {
      deleteSupervisor(sup.id);
      addNotification({
        title: 'Supervisor Revoked',
        message: `Supervisor account for ${sup.name} has been deleted.`,
        type: 'System'
      });
    }
  };

  const filteredSupervisors = supervisors.filter(sup => {
    const matchesSearch = 
      sup.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sup.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sup.phone.includes(searchQuery) ||
      sup.id.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (filterShift === 'All') return matchesSearch;
    return matchesSearch && sup.shift.includes(filterShift);
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-700/80 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full bg-red-100 dark:bg-red-950/60 text-[#E7180B] text-[11px] font-black uppercase tracking-wider flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>RBAC Permission Engine</span>
            </span>
            <span className="text-xs text-slate-400 font-bold">• 1 Master Manager & Multiple Supervisors</span>
          </div>
          <h1 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
            Supervisors & Module Access Control
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Manage operational supervisors, create new supervisor profiles, and configure module-by-module permission access.
          </p>
        </div>

        {isAdminRole && (
          <button
            onClick={handleOpenAddModal}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#E7180B] hover:bg-[#C51105] text-white text-xs font-black shadow-md shadow-[#E7180B]/20 transition-all shrink-0 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Create New Supervisor</span>
          </button>
        )}
      </div>

      {/* Single Manager Highlight Box */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 rounded-2xl p-5 text-white border border-slate-700 shadow-md">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200"
                alt="Master Manager"
                className="w-14 h-14 rounded-2xl object-cover border-2 border-red-500 shadow-md"
              />
              <div className="absolute -bottom-1 -right-1 bg-red-600 p-1 rounded-full text-white" title="Master Manager">
                <Crown className="w-3.5 h-3.5" />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold text-white">Rajesh Sharma</h2>
                <span className="px-2 py-0.5 rounded-md bg-red-600/90 text-white text-[10px] font-black uppercase tracking-wider">
                  Single Master Manager
                </span>
              </div>
              <p className="text-xs text-slate-300 font-medium">manager@freshcatch.com • Executive Operations</p>
              <p className="text-[11px] text-emerald-400 font-bold mt-0.5 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Full System Access • Unrestricted Authority on All 14 Modules</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAdminRole ? (
              <div className="px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700 text-right">
                <p className="text-[10px] text-slate-400 uppercase font-bold">Active Control Session</p>
                <p className="text-xs font-black text-amber-400">Master Admin Mode</p>
              </div>
            ) : (
              <div className="px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700 text-right">
                <p className="text-[10px] text-slate-400 uppercase font-bold">Active Control Session</p>
                <p className="text-xs font-black text-emerald-400">Supervisor Mode</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Supervisors List Section */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-xs p-6 space-y-4">
        {/* Controls Row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-[#E7180B]" />
              <span>Operational Supervisors ({filteredSupervisors.length})</span>
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            {/* Search */}
            <div className="relative flex-1 sm:w-60">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search supervisor name, phone..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-xs focus:outline-none focus:ring-2 focus:ring-[#E7180B]"
              />
            </div>

            {/* Shift Filter */}
            <select
              value={filterShift}
              onChange={e => setFilterShift(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-xs font-bold focus:outline-none"
            >
              <option value="All">All Shifts</option>
              <option value="Harbor">Harbor Shift</option>
              <option value="Order">Order Processing</option>
              <option value="Night">Night Audit</option>
            </select>
          </div>
        </div>

        {/* Supervisor Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredSupervisors.map(sup => {
            const isCurrentSession = activeSupervisor?.id === sup.id;

            return (
              <div 
                key={sup.id}
                className={`rounded-2xl border transition-all p-5 flex flex-col justify-between ${
                  isCurrentSession
                    ? 'border-[#E7180B] bg-red-50/20 dark:bg-red-950/20 shadow-md ring-2 ring-[#E7180B]/20'
                    : 'border-slate-200/80 dark:border-slate-700/80 bg-slate-50/50 dark:bg-slate-900/40 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <div>
                  {/* Top Bar */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={sup.avatar || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200"}
                        alt={sup.name}
                        className="w-11 h-11 rounded-xl object-cover border border-slate-200 dark:border-slate-700"
                      />
                      <div>
                        <h4 className="text-sm font-black text-slate-900 dark:text-white leading-tight">
                          {sup.name}
                        </h4>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                          ID: {sup.id}
                        </p>
                      </div>
                    </div>

                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      sup.status === 'Active' 
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400' 
                        : 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400'
                    }`}>
                      {sup.status}
                    </span>
                  </div>

                  {/* Details */}
                  <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 mb-4 bg-white dark:bg-slate-800 p-3 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate text-[11px] font-medium">{sup.shift}</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">Email:</span>
                      <span className="font-semibold">{sup.email}</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-slate-400">Phone:</span>
                      <span className="font-semibold">{sup.phone}</span>
                    </div>
                  </div>

                  {/* Permissions Chips */}
                  <div className="space-y-1 mb-4">
                    <p className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">
                      Granted Module Access ({sup.permissions.length} of 14)
                    </p>
                    <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto pr-1 scrollbar-thin">
                      {sup.permissions.map(mod => (
                        <span 
                          key={mod} 
                          className="px-2 py-0.5 rounded-md bg-slate-200/80 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-[10px] font-bold capitalize"
                        >
                          {mod}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Footer Buttons */}
                <div className="pt-3 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between gap-2">
                  {isAdminRole ? (
                    <button
                      onClick={() => switchSupervisorSession(sup.id)}
                      className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        isCurrentSession
                          ? 'bg-emerald-600 text-white font-extrabold'
                          : 'bg-slate-100 dark:bg-slate-800 hover:bg-[#E7180B] hover:text-white text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>{isCurrentSession ? 'Active Session' : 'Switch Session'}</span>
                    </button>
                  ) : (
                    <div className="flex-1 flex items-center gap-1.5 text-xs font-medium">
                      {isCurrentSession ? (
                        <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-extrabold text-xs">
                          <UserCheck className="w-3.5 h-3.5" /> Active Account
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-slate-500 text-xs font-semibold">
                          <ShieldCheck className="w-3.5 h-3.5 text-slate-400" /> Supervisor Account
                        </span>
                      )}
                    </div>
                  )}

                  {isAdminRole && (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleOpenEditModal(sup)}
                        title="Edit Supervisor & Permissions"
                        className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-[#E7180B] transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleDelete(sup)}
                        title="Delete Supervisor"
                        className="p-2 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 hover:bg-red-100 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* CREATE / EDIT SUPERVISOR MODAL */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        maxWidth="3xl"
        title={editingSupervisor ? `Edit Supervisor: ${editingSupervisor.name}` : "Create New Operational Supervisor"}
      >
        <form onSubmit={handleSubmitSupervisor} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Anand Varma"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-[#E7180B]/50"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Official Email Address *
              </label>
              <input
                type="email"
                required
                placeholder="anand@freshcatch.com"
                value={formData.email}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-[#E7180B]/50"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Phone Number
              </label>
              <input
                type="text"
                placeholder="+91 98765 00000"
                value={formData.phone}
                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Security Passcode PIN
              </label>
              <input
                type="text"
                placeholder="1234"
                value={formData.pinCode}
                onChange={e => setFormData({ ...formData, pinCode: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-medium font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Assigned Shift / Operations Branch
              </label>
              <select
                value={formData.shift}
                onChange={e => setFormData({ ...formData, shift: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-bold"
              >
                <option value="Morning Harbor Shift (06:00 AM - 02:00 PM)">Morning Harbor Shift (06:00 AM - 02:00 PM)</option>
                <option value="Order Processing & Dispatch Shift (09:00 AM - 05:00 PM)">Order Processing & Dispatch Shift (09:00 AM - 05:00 PM)</option>
                <option value="Night Receiving & Quality Audit (04:00 PM - 12:00 AM)">Night Receiving & Quality Audit (04:00 PM - 12:00 AM)</option>
                <option value="Store Operations Supervisor">Store Operations Supervisor</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Account Status
              </label>
              <select
                value={formData.status}
                onChange={e => setFormData({ ...formData, status: e.target.value as any })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-bold"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="On Leave">On Leave</option>
              </select>
            </div>
          </div>

          {/* Quick Presets for Module Access */}
          <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-700">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <label className="block text-xs font-black text-slate-900 dark:text-white">
                Module Permission Access Control ({formData.permissions.length} selected)
              </label>

              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => handleApplyPreset('all')}
                  className="px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-700 text-[10px] font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-300 cursor-pointer"
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPreset('inventory')}
                  className="px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-700 text-[10px] font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-300 cursor-pointer"
                >
                  Inventory Preset
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPreset('fulfillment')}
                  className="px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-700 text-[10px] font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-300 cursor-pointer"
                >
                  Orders Preset
                </button>
              </div>
            </div>

            {/* Modules Checkbox Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto p-2 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-700 scrollbar-thin">
              {MODULE_DEFINITIONS.map(mod => {
                const isSelected = formData.permissions.includes(mod.id);
                return (
                  <div
                    key={mod.id}
                    onClick={() => handleToggleModulePermission(mod.id)}
                    className={`flex items-start gap-2.5 p-2.5 rounded-xl border cursor-pointer select-none transition-all ${
                      isSelected
                        ? 'bg-white dark:bg-slate-800 border-[#E7180B] text-slate-900 dark:text-white shadow-xs'
                        : 'border-slate-200 dark:border-slate-800 text-slate-500 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <div className="pt-0.5 shrink-0">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        readOnly
                        className="rounded text-[#E7180B] focus:ring-[#E7180B] pointer-events-none"
                      />
                    </div>
                    <div>
                      <p className="text-xs font-bold leading-tight">{mod.name}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{mod.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#E7180B] hover:bg-[#C51105] text-white text-xs font-black shadow-md shadow-[#E7180B]/20 cursor-pointer"
            >
              {editingSupervisor ? 'Save Supervisor Changes' : 'Create Supervisor Account'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

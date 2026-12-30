import React, { useState, useEffect } from 'react';
import { 
  Package, 
  MapPin, 
  Edit3, 
  Save, 
  X, 
  ShieldCheck,
  User,
  Phone,
  Mail,
  Plus,
  Trash2,
  Check,
  Building,
  Home,
  Briefcase,
  LogOut
} from 'lucide-react';
import { useCustomer } from '@client/hooks/CustomerContext';
import { useNotifications } from '@client/hooks/NotificationContext';
import { useAuth } from '@client/hooks/AuthContext';

export interface SavedAddress {
  id: string;
  type: 'Home' | 'Work' | 'Other';
  name: string;
  phone: string;
  doorNo: string;
  street: string;
  area: string;
  city: string;
  pincode: string;
  isDefault: boolean;
}

const INITIAL_ADDRESSES: SavedAddress[] = [
  {
    id: 'ADDR-1',
    type: 'Home',
    name: 'Anand Raj',
    phone: '+91 98401 22233',
    doorNo: 'Door No. 14',
    street: 'Beach Road',
    area: 'Parangipettai Harbour',
    city: 'Chennai',
    pincode: '600013',
    isDefault: true,
  },
  {
    id: 'ADDR-2',
    type: 'Work',
    name: 'Anand Raj',
    phone: '+91 98401 22233',
    doorNo: 'Suite 402, IT Tower',
    street: 'OMR Expressway',
    area: 'Perungudi',
    city: 'Chennai',
    pincode: '600096',
    isDefault: false,
  }
];

export const CustomerProfileView: React.FC = () => {
  const { 
    customerOrders, 
    setActiveTab 
  } = useCustomer();
  const { addToast } = useNotifications();
  const { user, logout, isAuthenticated } = useAuth();

  const [activeSubTab, setActiveSubTab] = useState<'orders' | 'addresses'>('orders');

  // Customer Profile State
  const [customerInfo, setCustomerInfo] = useState(() => {
    if (user) {
      return {
        name: user.name,
        phone: user.phone || '+91 98401 22233',
        email: user.email,
        joinedDate: user.lastLogin || '2026'
      };
    }
    try {
      const saved = localStorage.getItem('fc_customer_profile') || localStorage.getItem('7b_customer_profile');
      return saved ? JSON.parse(saved) : {
        name: 'Anand Raj',
        phone: '+91 98401 22233',
        email: 'anand.raj@gmail.com',
        joinedDate: 'Jan 2026'
      };
    } catch {
      return {
        name: 'Anand Raj',
        phone: '+91 98401 22233',
        email: 'anand.raj@gmail.com',
        joinedDate: 'Jan 2026'
      };
    }
  });

  useEffect(() => {
    if (user) {
      setCustomerInfo({
        name: user.name,
        phone: user.phone || '+91 98401 22233',
        email: user.email,
        joinedDate: user.lastLogin || '2026'
      });
    }
  }, [user]);

  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState(customerInfo);

  // Address State
  const [addresses, setAddresses] = useState<SavedAddress[]>(() => {
    try {
      const saved = localStorage.getItem('fc_saved_addresses') || localStorage.getItem('7b_saved_addresses');
      return saved ? JSON.parse(saved) : INITIAL_ADDRESSES;
    } catch {
      return INITIAL_ADDRESSES;
    }
  });

  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [addressForm, setAddressForm] = useState<Omit<SavedAddress, 'id'>>({
    type: 'Home',
    name: customerInfo.name,
    phone: customerInfo.phone,
    doorNo: '',
    street: '',
    area: '',
    city: 'Chennai',
    pincode: '600013',
    isDefault: false
  });

  useEffect(() => {
    localStorage.setItem('fc_customer_profile', JSON.stringify(customerInfo));
  }, [customerInfo]);

  useEffect(() => {
    localStorage.setItem('fc_saved_addresses', JSON.stringify(addresses));
  }, [addresses]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editForm.name.trim() || !editForm.phone.trim() || !editForm.email.trim()) {
      addToast('Please fill in all profile fields', 'error');
      return;
    }
    setCustomerInfo(editForm);
    setIsEditing(false);
    addToast('Profile details updated successfully! ✨', 'success');
  };

  const handleCancelEdit = () => {
    setEditForm(customerInfo);
    setIsEditing(false);
  };

  // Address Handlers
  const handleOpenAddAddress = () => {
    setAddressForm({
      type: 'Home',
      name: customerInfo.name,
      phone: customerInfo.phone,
      doorNo: '',
      street: '',
      area: '',
      city: 'Chennai',
      pincode: '600013',
      isDefault: addresses.length === 0
    });
    setEditingAddressId(null);
    setIsAddingAddress(true);
  };

  const handleOpenEditAddress = (addr: SavedAddress) => {
    setAddressForm({
      type: addr.type,
      name: addr.name,
      phone: addr.phone,
      doorNo: addr.doorNo,
      street: addr.street,
      area: addr.area,
      city: addr.city,
      pincode: addr.pincode,
      isDefault: addr.isDefault
    });
    setEditingAddressId(addr.id);
    setIsAddingAddress(false);
  };

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addressForm.doorNo.trim() || !addressForm.street.trim() || !addressForm.area.trim() || !addressForm.pincode.trim()) {
      addToast('Please fill in all required address fields', 'error');
      return;
    }

    if (editingAddressId) {
      // Edit existing
      setAddresses(prev => prev.map(addr => {
        if (addr.id === editingAddressId) {
          return {
            ...addr,
            ...addressForm
          };
        }
        if (addressForm.isDefault) {
          return { ...addr, isDefault: false };
        }
        return addr;
      }));
      addToast('Address updated successfully! 📍', 'success');
    } else {
      // Add new
      const newAddress: SavedAddress = {
        id: `ADDR-${Date.now()}`,
        ...addressForm
      };
      setAddresses(prev => {
        const updated = addressForm.isDefault ? prev.map(a => ({ ...a, isDefault: false })) : [...prev];
        return [...updated, newAddress];
      });
      addToast('New delivery address added! 📍', 'success');
    }

    setIsAddingAddress(false);
    setEditingAddressId(null);
  };

  const handleDeleteAddress = (id: string) => {
    const addrToDelete = addresses.find(a => a.id === id);
    if (addrToDelete?.isDefault && addresses.length > 1) {
      addToast('Cannot delete default address. Please set another address as default first.', 'error');
      return;
    }
    setAddresses(prev => prev.filter(a => a.id !== id));
    addToast('Address removed', 'info');
  };

  const handleSetDefaultAddress = (id: string) => {
    setAddresses(prev => prev.map(a => ({
      ...a,
      isDefault: a.id === id
    })));
    addToast('Set as default delivery address', 'success');
  };

  // Get initials for avatar
  const getInitials = (name: string) => {
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase() || 'AR';
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12 animate-fadeIn">
      
      {!isAuthenticated && (
        <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/30 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-500 flex items-center justify-center shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">Browsing as Guest</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">Sign in or create an account to save your profile & track all your seafood orders across devices.</p>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('login')}
            className="px-4 py-2 bg-[#15803D] hover:bg-[#14532D] text-white rounded-xl text-xs font-black shadow-md transition-all cursor-pointer shrink-0"
          >
            Sign In / Register
          </button>
        </div>
      )}

      {/* Profile Header */}
      <div className="bg-gradient-to-r from-[#15803D] to-[#14532D] rounded-3xl p-6 sm:p-8 text-white shadow-xl">
        {!isEditing ? (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4 text-center sm:text-left">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#15803D] to-[#15803D] p-1 shadow-lg shrink-0">
                <div className="w-full h-full bg-slate-900 rounded-[14px] flex items-center justify-center font-black text-2xl text-white">
                  {getInitials(customerInfo.name)}
                </div>
              </div>
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-yellow-400 text-slate-900 text-[10px] font-extrabold uppercase tracking-wider inline-block mb-1">
                  VIP Customer
                </span>
                <h1 className="text-2xl font-black text-white">{customerInfo.name}</h1>
                <p className="text-xs text-slate-400 mt-0.5">{customerInfo.phone} • {customerInfo.email}</p>
              </div>
            </div>

            <button
              onClick={() => {
                setEditForm(customerInfo);
                setIsEditing(true);
              }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs font-bold transition-all cursor-pointer shadow-sm"
            >
              <Edit3 className="w-4 h-4 text-[#15803D]" />
              <span>Edit Details</span>
            </button>
          </div>
        ) : (
          /* Edit Form */
          <form onSubmit={handleSaveProfile} className="space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-[#15803D]" />
                Edit Profile Details
              </h2>
              <button
                type="button"
                onClick={handleCancelEdit}
                className="text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#15803D]" />
                  Full Name
                </label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  placeholder="Enter full name"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#15803D]" />
                  Phone Number
                </label>
                <input
                  type="text"
                  value={editForm.phone}
                  onChange={e => setEditForm({ ...editForm, phone: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  placeholder="Enter phone number"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#15803D]" />
                  Email Address
                </label>
                <input
                  type="email"
                  value={editForm.email}
                  onChange={e => setEditForm({ ...editForm, email: e.target.value })}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                  placeholder="Enter email address"
                  required
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={handleCancelEdit}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-slate-700 text-xs font-bold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#15803D] hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 shadow-md"
              >
                <Save className="w-4 h-4" />
                Save Profile
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        {[
          { id: 'orders', label: 'Order History', icon: Package },
          { id: 'addresses', label: 'Saved Addresses', icon: MapPin }
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                activeSubTab === tab.id
                  ? 'bg-[#15803D] text-white shadow-md'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Sub-Tab Content */}
      {activeSubTab === 'orders' && (
        <div className="space-y-4">
          <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Your Orders ({customerOrders.length})</h3>
          {customerOrders.map(order => (
            <div key={order.id} className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-700/80 space-y-3 shadow-xs">
              <div className="flex items-center justify-between text-xs border-b border-slate-100 dark:border-slate-700 pb-3">
                <div>
                  <span className="font-black text-slate-900 dark:text-white text-sm">#{order.orderNumber}</span>
                  <p className="text-[11px] text-slate-400">{order.createdAt.split('T')[0]}</p>
                </div>
                <div className="text-right">
                  <span className="px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-extrabold text-[10px] uppercase">
                    {order.deliveryStatus}
                  </span>
                  <p className="text-xs font-black text-[#15803D] mt-1">₹{order.grandTotal.toLocaleString('en-IN')}</p>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-slate-700 dark:text-slate-300">
                    <span>{item.name} ({item.quantity}x)</span>
                    <strong className="text-slate-900 dark:text-white">₹{item.price * item.quantity}</strong>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex justify-end">
                <button 
                  onClick={() => setActiveTab('orders')}
                  className="px-4 py-2 rounded-xl bg-[#15803D] text-white text-xs font-bold shadow-xs cursor-pointer"
                >
                  Track Live Delivery
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeSubTab === 'addresses' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
              Saved Delivery Addresses ({addresses.length})
            </h3>
            {!isAddingAddress && !editingAddressId && (
              <button
                onClick={handleOpenAddAddress}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#15803D] hover:bg-emerald-700 text-white text-xs font-bold transition-all cursor-pointer shadow-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Address</span>
              </button>
            )}
          </div>

          {/* Add or Edit Address Form */}
          {(isAddingAddress || editingAddressId) && (
            <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border-2 border-[#15803D] shadow-lg animate-fadeIn space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-3">
                <h4 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#15803D]" />
                  {editingAddressId ? 'Edit Delivery Address' : 'Add New Delivery Address'}
                </h4>
                <button
                  onClick={() => {
                    setIsAddingAddress(false);
                    setEditingAddressId(null);
                  }}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveAddress} className="space-y-4">
                {/* Type Selection */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                    Address Label
                  </label>
                  <div className="flex gap-2">
                    {[
                      { type: 'Home', icon: Home },
                      { type: 'Work', icon: Briefcase },
                      { type: 'Other', icon: Building }
                    ].map(item => {
                      const Icon = item.icon;
                      const isSelected = addressForm.type === item.type;
                      return (
                        <button
                          key={item.type}
                          type="button"
                          onClick={() => setAddressForm({ ...addressForm, type: item.type as any })}
                          className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[#15803D] text-white shadow-xs'
                              : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{item.type}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">Recipient Name</label>
                    <input
                      type="text"
                      value={addressForm.name}
                      onChange={e => setAddressForm({ ...addressForm, name: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">Phone Number</label>
                    <input
                      type="text"
                      value={addressForm.phone}
                      onChange={e => setAddressForm({ ...addressForm, phone: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">Flat / Door / House No.</label>
                    <input
                      type="text"
                      value={addressForm.doorNo}
                      onChange={e => setAddressForm({ ...addressForm, doorNo: e.target.value })}
                      placeholder="e.g. Door No. 14 / Flat 3B"
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">Street / Building Name</label>
                    <input
                      type="text"
                      value={addressForm.street}
                      onChange={e => setAddressForm({ ...addressForm, street: e.target.value })}
                      placeholder="e.g. Beach Road / OMR Expressway"
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">Area / Landmark</label>
                    <input
                      type="text"
                      value={addressForm.area}
                      onChange={e => setAddressForm({ ...addressForm, area: e.target.value })}
                      placeholder="e.g. Parangipettai Harbour"
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">City</label>
                    <input
                      type="text"
                      value={addressForm.city}
                      onChange={e => setAddressForm({ ...addressForm, city: e.target.value })}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">Pincode</label>
                    <input
                      type="text"
                      value={addressForm.pincode}
                      onChange={e => setAddressForm({ ...addressForm, pincode: e.target.value })}
                      placeholder="600013"
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                      required
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="isDefaultCheck"
                    checked={addressForm.isDefault}
                    onChange={e => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
                    className="rounded text-[#15803D] focus:ring-[#15803D] w-4 h-4"
                  />
                  <label htmlFor="isDefaultCheck" className="text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                    Set as default delivery address
                  </label>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddingAddress(false);
                      setEditingAddressId(null);
                    }}
                    className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 text-xs font-bold transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#15803D] hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 shadow-md"
                  >
                    <Save className="w-4 h-4" />
                    <span>{editingAddressId ? 'Update Address' : 'Save Address'}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Saved Address Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {addresses.map(addr => (
              <div
                key={addr.id}
                className={`bg-white dark:bg-slate-800 p-5 rounded-3xl border-2 transition-all space-y-3 relative shadow-xs ${
                  addr.isDefault 
                    ? 'border-[#15803D]' 
                    : 'border-slate-200/80 dark:border-slate-700/80 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 text-[10px] font-extrabold uppercase">
                      {addr.type}
                    </span>
                    {addr.isDefault && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#15803D] text-white text-[10px] font-black uppercase">
                        Default
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEditAddress(addr)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-[#15803D] hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                      title="Edit Address"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    {addresses.length > 1 && (
                      <button
                        onClick={() => handleDeleteAddress(addr.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors cursor-pointer"
                        title="Delete Address"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">{addr.name}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    {addr.doorNo}, {addr.street}, {addr.area}, {addr.city} - {addr.pincode}
                  </p>
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-1">{addr.phone}</p>
                </div>

                {!addr.isDefault && (
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-700/60">
                    <button
                      onClick={() => handleSetDefaultAddress(addr.id)}
                      className="text-xs font-bold text-[#15803D] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Make Default Address
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};



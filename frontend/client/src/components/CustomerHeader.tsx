import React, { useState, useRef, useEffect } from 'react';
import { 
  ShoppingBag, 
  Heart, 
  Search, 
  Mic, 
  Globe, 
  User, 
  MapPin, 
  Clock, 
  PhoneCall, 
  Menu, 
  X, 
  ChevronDown, 
  ShieldCheck, 
  Zap, 
  Sparkles,
  LayoutDashboard,
  Sun,
  Moon,
  Package,
  LogOut
} from 'lucide-react';
import { useCustomer } from '@client/hooks/CustomerContext';
import { useAuth } from '@client/hooks/AuthContext';

interface CustomerHeaderProps {
  onSwitchToAdmin?: () => void;
}

export const CustomerHeader: React.FC<CustomerHeaderProps> = ({ onSwitchToAdmin }) => {
  const { 
    language, 
    setLanguage, 
    activeTab, 
    setActiveTab, 
    setSelectedCategory,
    setSelectedFreshness,
    cartTotalCount, 
    cartSubtotal, 
    wishlist, 
    searchQuery, 
    setSearchQuery, 
    setIsCartOpen,
    setViewMode,
    customerOrders,
    refreshData 
  } = useCustomer();

  const { isAuthenticated, user, theme, toggleTheme, logout } = useAuth();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isVoiceListening, setIsVoiceListening] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target as Node)) {
        setIsProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleVoiceSearch = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Voice search is not supported in this browser. Try Chrome!');
      return;
    }
    
    setIsVoiceListening(true);
    try {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = language === 'ta' ? 'ta-IN' : 'en-US';
      recognition.start();

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setSearchQuery(transcript);
        setActiveTab('shop');
        setIsVoiceListening(false);
      };

      recognition.onerror = () => {
        setIsVoiceListening(false);
      };

      recognition.onend = () => {
        setIsVoiceListening(false);
      };
    } catch {
      setIsVoiceListening(false);
    }
  };

  const navLinks = [
    { id: 'home', label: language === 'ta' ? 'முகப்பு' : 'Home' },
    { id: 'shop', label: language === 'ta' ? 'இப்போதே வாங்கு' : 'Buy Now' },
    { id: 'categories', label: language === 'ta' ? 'வகைகள்' : 'Categories' },
    { id: 'orders', label: language === 'ta' ? 'ஆர்டர்கள்' : 'Orders' },
    { id: 'about', label: language === 'ta' ? 'எங்களைப் பற்றி' : 'About Us' },
    { id: 'contact', label: language === 'ta' ? 'தொடர்பு கொள்ள' : 'Contact Us' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white dark:bg-slate-900 shadow-sm border-b border-slate-100 dark:border-slate-800 transition-all">
      {/* Top Banner Bar */}
      <div className="bg-[#15803D] text-white text-[11px] py-1.5 px-4 font-medium">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-4 text-slate-100 font-semibold flex-wrap justify-center sm:justify-start">
            <span className="flex items-center gap-1.5 bg-white/10 px-2 py-0.5 rounded-full">
              <Zap className="w-3 h-3 text-yellow-300 animate-pulse" />
              <span>{language === 'ta' ? 'காலை 6 மணி நேரடி மீன் பிடிப்பு' : 'Daily Morning Harbor Catch • 90 Mins Delivery'}</span>
            </span>
            <span className="hidden md:inline-flex items-center gap-1 text-white/90">
              <MapPin className="w-3 h-3 text-emerald-300" />
              <span>Delivering from: <strong>Parangipettai Fishing Port Hub (608502)</strong></span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <a href="tel:+919128012005" className="hidden lg:flex items-center gap-1 hover:text-yellow-200 transition-colors">
              <PhoneCall className="w-3 h-3" />
              <span>+91 91280 12005</span>
            </a>

            {/* Dark Mode Toggle (Top bar) */}
            <button
              onClick={toggleTheme}
              className="flex items-center gap-1.5 bg-white/15 hover:bg-white/25 px-2.5 py-0.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer text-white"
              title={theme === 'dark' ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3 h-3 text-amber-300" />
                  <span>Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3 h-3 text-slate-200" />
                  <span>Dark</span>
                </>
              )}
            </button>

            {/* Language Switcher */}
            <button 
              onClick={() => setLanguage(language === 'en' ? 'ta' : 'en')}
              className="flex items-center gap-1 bg-white/15 hover:bg-white/25 px-2.5 py-0.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer"
            >
              <Globe className="w-3 h-3 text-emerald-200" />
              <span>{language === 'en' ? 'தமிழ் (Tamil)' : 'English'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Header Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex items-center justify-between gap-4">
          
          {/* Logo & Mobile Menu Trigger */}
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

            <button 
              onClick={() => setActiveTab('home')}
              className="flex items-center gap-2.5 group cursor-pointer text-left"
            >
              <div className="w-11 h-11 rounded-2xl bg-white p-0.5 shadow-md shadow-[#15803D]/20 border border-emerald-100 dark:border-emerald-900/50 group-hover:scale-105 transition-transform overflow-hidden shrink-0">
                <img
                  src="/fresh-catch-logo.webp"
                  alt="Fresh Catch Seafood"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <span className="font-black text-xl tracking-tight text-slate-900 dark:text-white block leading-none">
                  FRESH CATCH
                </span>
                <span className="text-[10px] text-[#15803D] font-extrabold uppercase tracking-widest block mt-0.5">
                  Seafood Express
                </span>
              </div>
            </button>
          </div>

          {/* Search Bar with Live Suggestions & Voice */}
          <div className="hidden md:flex flex-1 max-w-md mx-4 relative">
            <div className="relative w-full">
              <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setActiveTab('shop');
                  }
                }}
                placeholder={language === 'ta' ? 'மீன், இறால், நண்டு தேடவும்...' : 'Search Seer Fish, Tiger Prawns, Mud Crabs...'}
                className="w-full pl-10 pr-10 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-transparent focus:border-[#15803D] dark:focus:border-[#15803D] text-xs font-medium text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none transition-all shadow-inner"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <button 
                onClick={handleVoiceSearch}
                className={`absolute right-3 top-2.5 p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors ${
                  isVoiceListening ? 'text-[#15803D] animate-bounce' : 'text-slate-400'
                }`}
                title="Voice Search"
              >
                <Mic className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* User Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Admin Panel Button */}
            {(user?.role === 'Manager' || user?.role === 'Supervisor' || String(user?.role || '').toUpperCase() === 'ADMIN' || String(user?.role || '').toUpperCase() === 'SUPERVISOR') && onSwitchToAdmin && (
              <button
                onClick={onSwitchToAdmin}
                className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-[#14532D] text-white dark:bg-[#14532D] hover:bg-[#166534] dark:hover:bg-[#166534] font-extrabold text-xs shadow-sm transition-all cursor-pointer border border-emerald-900"
                title="Open Admin Panel & Manager Dashboard"
              >
                <ShieldCheck className="w-4 h-4 text-[#15803D]" />
                <span className="hidden sm:inline">Admin Panel</span>
              </button>
            )}

            {/* Wishlist Button */}
            <button 
              onClick={() => setActiveTab('wishlist')}
              className="relative p-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-[#15803D] hover:bg-emerald-50 dark:hover:bg-slate-700 transition-all cursor-pointer"
              title="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#15803D] text-white text-[10px] font-extrabold flex items-center justify-center ring-2 ring-white dark:ring-slate-900">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Cart Button */}
            <button 
              onClick={() => setIsCartOpen(true)}
              className="flex items-center gap-2 pl-3 pr-4 py-2 rounded-2xl bg-gradient-to-r from-[#15803D] to-[#14532D] text-white font-extrabold text-xs shadow-md shadow-[#15803D]/20 hover:opacity-95 transition-all cursor-pointer"
            >
              <div className="relative">
                <ShoppingBag className="w-5 h-5" />
                {cartTotalCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-white text-[#14532D] text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                    {cartTotalCount}
                  </span>
                )}
              </div>
              <span className="hidden sm:inline">₹{cartSubtotal.toLocaleString('en-IN')}</span>
            </button>

            {/* User Profile / Dashboard & Logout Dropdown */}
            {isAuthenticated && user ? (
              <div className="relative pl-2 border-l border-slate-200 dark:border-slate-800" ref={profileDropdownRef}>
                <button
                  onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                  className="flex items-center gap-2 p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all cursor-pointer border border-transparent focus:border-emerald-500"
                  title={`${user.name} (${user.role}) - Profile Menu`}
                >
                  {user.avatar || user.profileImage ? (
                    <img 
                      src={user.avatar || user.profileImage} 
                      alt={user.name} 
                      className="w-7 h-7 rounded-full object-cover ring-2 ring-emerald-500" 
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-xs">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="hidden lg:block text-left text-[11px] leading-tight pr-1">
                    <p className="font-extrabold truncate max-w-[100px] text-slate-900 dark:text-white">{user.name}</p>
                    <p className="text-[9px] text-emerald-500 font-bold uppercase">{user.role}</p>
                  </div>
                  <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${isProfileDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Profile Popover Menu */}
                {isProfileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-60 bg-[#14532D] text-white rounded-2xl shadow-2xl border border-emerald-900 p-3.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                    {/* Header Info */}
                    <div className="px-1 space-y-1">
                      <h4 className="font-extrabold text-sm text-white tracking-tight leading-tight">{user.name}</h4>
                      <p className="text-xs text-slate-400 truncate">{user.email}</p>
                      <div className="pt-1.5">
                        <span className="inline-block px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-emerald-950/80 text-emerald-400 border border-emerald-800/60 shadow-sm">
                          ROLE: {user.role?.toUpperCase() || 'USER'}
                        </span>
                      </div>
                    </div>

                    <div className="my-3 border-t border-white/10" />

                    {/* Menu Actions */}
                    <div className="space-y-1 text-xs font-semibold">
                      <button
                        onClick={() => { setActiveTab('orders'); setIsProfileDropdownOpen(false); }}
                        className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-emerald-50 hover:text-white hover:bg-white/10 transition-all text-left cursor-pointer"
                      >
                        <Package className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>My Order History</span>
                      </button>

                      <button
                        onClick={() => { setActiveTab('profile'); setIsProfileDropdownOpen(false); }}
                        className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-emerald-50 hover:text-white hover:bg-white/10 transition-all text-left cursor-pointer"
                      >
                        <User className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>My Profile Settings</span>
                      </button>

                      {(user.role === 'Manager' || user.role === 'Supervisor' || String(user.role || '').toUpperCase() === 'ADMIN' || String(user.role || '').toUpperCase() === 'SUPERVISOR') && onSwitchToAdmin && (
                        <button
                          onClick={() => { onSwitchToAdmin(); setIsProfileDropdownOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-emerald-100 hover:bg-white/10 transition-all text-left cursor-pointer"
                        >
                          <LayoutDashboard className="w-4 h-4 text-emerald-200 shrink-0" />
                          <span>Admin Panel</span>
                        </button>
                      )}

                      <div className="pt-1 my-1 border-t border-slate-800/60" />

                      <button
                        onClick={() => { logout(); setIsProfileDropdownOpen(false); }}
                        className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 transition-all text-left cursor-pointer font-bold"
                      >
                        <LogOut className="w-4 h-4 text-rose-400 shrink-0" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => setActiveTab('login')}
                className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-[#15803D]/10 hover:bg-[#15803D]/20 text-[#15803D] dark:bg-emerald-950/60 dark:hover:bg-emerald-900/60 dark:text-emerald-400 font-extrabold text-xs transition-all cursor-pointer border border-[#15803D]/20 dark:border-emerald-800/60 shadow-xs"
                title="Sign In / Register Account"
              >
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">Sign In / Register</span>
              </button>
            )}

            {/* Dark Mode Icon Button */}
            <button 
              onClick={toggleTheme}
              className="p-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all cursor-pointer"
              title={theme === 'dark' ? "Switch to Light Theme" : "Switch to Dark Theme"}
            >
              {theme === 'dark' ? (
                <Sun className="w-5 h-5 text-amber-400" />
              ) : (
                <Moon className="w-5 h-5 text-slate-700" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search Input */}
        <div className="mt-3 md:hidden">
          <div className="relative w-full">
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setActiveTab('shop');
                }
              }}
              placeholder="Search seafood..."
              className="w-full pl-9 pr-9 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs text-slate-900 dark:text-white"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1 mt-3 pt-2 border-t border-slate-100 dark:border-slate-800/80">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => {
                if (link.id === 'shop') {
                  setSelectedCategory('All');
                  setSelectedFreshness('All');
                }
                if (link.id === 'orders') {
                  refreshData();
                }
                setActiveTab(link.id);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === link.id
                  ? 'bg-emerald-50 dark:bg-slate-800 text-[#15803D] dark:text-emerald-400'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              {link.id === 'orders' && <Package className="w-3.5 h-3.5" />}
              <span>{link.label}</span>
              {link.id === 'orders' && customerOrders.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-black bg-[#15803D] text-white leading-none">
                  {customerOrders.length}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Mobile Menu Drawer */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-3 space-y-2 animate-fadeIn">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => {
                if (link.id === 'shop') {
                  setSelectedCategory('All');
                  setSelectedFreshness('All');
                }
                if (link.id === 'orders') {
                  refreshData();
                }
                setActiveTab(link.id);
                setIsMobileMenuOpen(false);
              }}
              className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between transition-all cursor-pointer ${
                activeTab === link.id
                  ? 'bg-[#15803D] text-white'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <span className="flex items-center gap-2">
                {link.id === 'orders' && <Package className="w-4 h-4" />}
                <span>{link.label}</span>
              </span>
              {link.id === 'orders' && customerOrders.length > 0 && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black leading-none ${
                  activeTab === link.id
                    ? 'bg-white text-[#15803D]'
                    : 'bg-[#15803D] text-white'
                }`}>
                  {customerOrders.length}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </header>
  );
};

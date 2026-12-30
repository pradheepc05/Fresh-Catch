import React, { useState } from 'react';
import { 
  Globe, 
  Image, 
  MessageSquare, 
  HelpCircle, 
  Save, 
  Plus, 
  Trash2, 
  ArrowUp, 
  ArrowDown, 
  Eye, 
  EyeOff, 
  Flame, 
  Zap, 
  Layers, 
  CheckCircle2, 
  RotateCcw,
  Sparkles,
  Store,
  Sliders,
  ShieldCheck,
  LayoutTemplate
} from 'lucide-react';
import { WebsiteBanner, FAQ, Testimonial, HomeSectionId, HomeLayoutSettings } from '@fresh-catch/shared/types';
import { INITIAL_BANNERS, INITIAL_FAQS } from '@fresh-catch/shared/constants/mockData';
import { useNotifications } from '@client/hooks/NotificationContext';
import { useCustomer, DEFAULT_HOME_LAYOUT_SETTINGS } from '@client/hooks/CustomerContext';

export const WebsiteView: React.FC = () => {
  const { addToast } = useNotifications();
  const { 
    homeLayout, 
    updateHomeLayout, 
    setPrimaryFirstDisplay, 
    reorderHomeSections, 
    toggleSectionVisibility,
    setViewMode,
    setActiveTab: setCustomerActiveTab
  } = useCustomer();

  const [activeTab, setActiveTab] = useState<'layout' | 'banners' | 'faqs' | 'seo' | 'contact'>('layout');
  const [banners, setBanners] = useState<WebsiteBanner[]>(INITIAL_BANNERS);
  const [faqs, setFaqs] = useState<FAQ[]>(INITIAL_FAQS);

  // Local editable copy for the Layout Settings
  const [localLayout, setLocalLayout] = useState<HomeLayoutSettings>(homeLayout || DEFAULT_HOME_LAYOUT_SETTINGS);

  const [seoState, setSeoState] = useState({
    metaTitle: "Fresh Catch - 100% Fresh Harbour Catch Delivered Daily",
    metaDescription: "Buy fresh Seer Fish, Black Tiger Prawns, Live Mud Crab, and White Pomfret online. Insulated 0-4°C cold chain delivery across major cities.",
    keywords: "fresh fish online, seer fish steaks, jumbo tiger prawns, live mud crab, seafood delivery, fresh catch"
  });

  const [contactState, setContactState] = useState({
    phone: "+91 91280 12005",
    email: "freshcatcheafood@gmail.com",
    address: "Parangipettai Fishing Port, Parangipettai, Cuddalore, Tamil Nadu 608502",
    facebook: "https://facebook.com/freshcatch",
    instagram: "https://instagram.com/freshcatch"
  });

  const handleSaveSEO = (e: React.FormEvent) => {
    e.preventDefault();
    addToast("Saved Website CMS & SEO Metadata successfully!", "success");
  };

  const handleSaveContact = (e: React.FormEvent) => {
    e.preventDefault();
    addToast("Saved Contact Information & Social Links!", "success");
  };

  // Switch which section displays first (Fresh Catch vs Most Ordered)
  const handleSelectFirstDisplay = (first: 'fresh_catch' | 'most_ordered') => {
    setPrimaryFirstDisplay(first);
    
    // Update local state copy
    setLocalLayout(prev => {
      let newOrder = [...prev.sectionOrder];
      const freshIndex = newOrder.indexOf('fresh_catch');
      const mostIndex = newOrder.indexOf('most_ordered');
      
      if (freshIndex !== -1 && mostIndex !== -1) {
        const minIndex = Math.min(freshIndex, mostIndex);
        newOrder = newOrder.filter(id => id !== 'fresh_catch' && id !== 'most_ordered');
        if (first === 'fresh_catch') {
          newOrder.splice(minIndex, 0, 'fresh_catch', 'most_ordered');
        } else {
          newOrder.splice(minIndex, 0, 'most_ordered', 'fresh_catch');
        }
      }

      return {
        ...prev,
        primaryFirstDisplay: first,
        sectionOrder: newOrder
      };
    });

    addToast(
      first === 'fresh_catch' 
        ? "Display Order Updated: 'Fresh Catch Today' will now show FIRST on Storefront!" 
        : "Display Order Updated: 'Most Ordered Seafood' will now show FIRST on Storefront!", 
      "success"
    );
  };

  // Move section position up or down
  const handleMoveSection = (index: number, direction: 'up' | 'down') => {
    const newOrder = [...localLayout.sectionOrder];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newOrder.length) return;

    const temp = newOrder[index];
    newOrder[index] = newOrder[targetIndex];
    newOrder[targetIndex] = temp;

    const freshIdx = newOrder.indexOf('fresh_catch');
    const mostIdx = newOrder.indexOf('most_ordered');
    let primaryFirst: 'fresh_catch' | 'most_ordered' = localLayout.primaryFirstDisplay;
    if (freshIdx !== -1 && mostIdx !== -1) {
      primaryFirst = freshIdx < mostIdx ? 'fresh_catch' : 'most_ordered';
    }

    const updated: HomeLayoutSettings = {
      ...localLayout,
      primaryFirstDisplay: primaryFirst,
      sectionOrder: newOrder
    };

    setLocalLayout(updated);
    updateHomeLayout(updated);
    addToast("Updated Homepage section sequence", "info");
  };

  // Toggle visibility of a section
  const handleToggleVisibility = (sectionId: HomeSectionId) => {
    const currentVis = localLayout.sections[sectionId]?.isVisible ?? true;
    const updated: HomeLayoutSettings = {
      ...localLayout,
      sections: {
        ...localLayout.sections,
        [sectionId]: {
          ...localLayout.sections[sectionId],
          isVisible: !currentVis
        }
      }
    };
    setLocalLayout(updated);
    updateHomeLayout(updated);
    addToast(`${getSectionMeta(sectionId).name} is now ${!currentVis ? 'Visible' : 'Hidden'} on storefront`, "info");
  };

  // Save all custom layout parameters
  const handleSaveAllLayout = () => {
    updateHomeLayout(localLayout);
    addToast("All Homepage Layout, Section Order, & Display settings saved successfully!", "success");
  };

  // Reset to default
  const handleResetDefaultLayout = () => {
    setLocalLayout(DEFAULT_HOME_LAYOUT_SETTINGS);
    updateHomeLayout(DEFAULT_HOME_LAYOUT_SETTINGS);
    addToast("Reset homepage layout to default order", "info");
  };

  // Helper labels & icons
  const getSectionMeta = (id: HomeSectionId) => {
    switch (id) {
      case 'fresh_catch':
        return {
          name: 'Fresh Catch Today',
          tag: 'Daily Harbour Catch',
          icon: Zap,
          color: 'text-[#0097A7]',
          bg: 'bg-cyan-50 dark:bg-cyan-950/40 border-cyan-200 dark:border-cyan-800'
        };
      case 'most_ordered':
        return {
          name: 'Most Ordered Seafood',
          tag: 'Bestsellers & Popular',
          icon: Flame,
          color: 'text-[#D32F2F]',
          bg: 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800'
        };
      case 'categories':
        return {
          name: 'Seafood Categories Grid',
          tag: 'Catalog Navigation',
          icon: Layers,
          color: 'text-indigo-500',
          bg: 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800'
        };
      case 'flash_sale':
        return {
          name: "Today's Catch Flash Sale Banner",
          tag: 'Countdown Timer & Deal',
          icon: Sparkles,
          color: 'text-amber-500',
          bg: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800'
        };
      case 'harbor_promise':
        return {
          name: 'Harbour Direct Promise & Guarantee',
          tag: 'Trust & Cold Chain Badges',
          icon: ShieldCheck,
          color: 'text-emerald-500',
          bg: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800'
        };
      default:
        return {
          name: id,
          tag: 'Homepage Section',
          icon: LayoutTemplate,
          color: 'text-slate-500',
          bg: 'bg-slate-50 dark:bg-slate-800 border-slate-200'
        };
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <span>Website CMS & Homepage Display Control</span>
            <span className="px-2.5 py-0.5 rounded-full bg-[#E7180B]/10 text-[#E7180B] text-xs font-extrabold uppercase">
              Live Storefront Sync
            </span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Control which section shows first (Most Ordered Seafood vs Fresh Catch Today), customize section sequence, titles, item limits, and sliders.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleSaveAllLayout}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E7180B] hover:bg-[#C51105] text-white text-xs font-black shadow-md shadow-[#E7180B]/20 transition-all cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save All Settings</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-700 text-xs font-bold overflow-x-auto">
        <button
          onClick={() => setActiveTab('layout')}
          className={`pb-3 px-4 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'layout' ? 'border-[#E7180B] text-[#E7180B]' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>Home Sections & Display Order</span>
        </button>

        <button
          onClick={() => setActiveTab('banners')}
          className={`pb-3 px-4 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'banners' ? 'border-[#E7180B] text-[#E7180B]' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Image className="w-4 h-4" />
          <span>Hero Sliders & Banners</span>
        </button>

        <button
          onClick={() => setActiveTab('faqs')}
          className={`pb-3 px-4 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'faqs' ? 'border-[#E7180B] text-[#E7180B]' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
          <span>Customer FAQs</span>
        </button>

        <button
          onClick={() => setActiveTab('seo')}
          className={`pb-3 px-4 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'seo' ? 'border-[#E7180B] text-[#E7180B]' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Globe className="w-4 h-4" />
          <span>SEO Meta Settings</span>
        </button>

        <button
          onClick={() => setActiveTab('contact')}
          className={`pb-3 px-4 border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'contact' ? 'border-[#E7180B] text-[#E7180B]' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Contact & Social Links</span>
        </button>
      </div>

      {/* TAB 1: HOME SECTIONS & DISPLAY ORDER (CORE FEATURE) */}
      {activeTab === 'layout' && (
        <div className="space-y-8">
          
          {/* Highlight Section: Quick 1-Click Priority Switcher */}
          <div className="bg-gradient-to-br from-slate-900 via-slate-850 to-slate-950 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-[11px] font-black uppercase tracking-wider inline-flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Primary Display Priority Selector</span>
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-white mt-2">
                  Which Seafood Section Should Display First?
                </h3>
                <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                  Choose whether the Customer Storefront Homepage highlights <strong>Fresh Catch Today</strong> (morning boat arrivals) or <strong>Most Ordered Seafood</strong> (top sales bestsellers) as the prominent top session.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={handleResetDefaultLayout}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold flex items-center gap-1.5 border border-slate-700 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Default Order</span>
                </button>
              </div>
            </div>

            {/* Selector Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Card 1: Fresh Catch Today First */}
              <div 
                onClick={() => handleSelectFirstDisplay('fresh_catch')}
                className={`p-5 rounded-2xl border-2 transition-all cursor-pointer relative overflow-hidden group ${
                  localLayout.primaryFirstDisplay === 'fresh_catch'
                    ? 'bg-cyan-950/60 border-cyan-400 ring-4 ring-cyan-500/20 shadow-lg shadow-cyan-950/50'
                    : 'bg-slate-800/60 border-slate-700/80 hover:border-cyan-500/50 opacity-80 hover:opacity-100'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black ${
                      localLayout.primaryFirstDisplay === 'fresh_catch' ? 'bg-cyan-500 text-slate-950 shadow-md' : 'bg-slate-700 text-cyan-400'
                    }`}>
                      <Zap className="w-6 h-6 fill-current" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-extrabold text-base text-white">Fresh Catch Today</h4>
                        <span className="px-2 py-0.5 rounded-full bg-cyan-400/20 text-cyan-300 text-[10px] font-black uppercase">
                          ⚡ Harbour Fresh
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-0.5">
                        Shows morning 04:30 AM Parangipettai harbour catches directly at the top.
                      </p>
                    </div>
                  </div>

                  {localLayout.primaryFirstDisplay === 'fresh_catch' && (
                    <div className="w-6 h-6 rounded-full bg-cyan-400 text-slate-950 flex items-center justify-center shrink-0 shadow-sm">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-cyan-500/20 flex items-center justify-between text-[11px] text-cyan-200/90 font-medium">
                  <span>Display Position: <strong>#1 In Product Sessions</strong></span>
                  <span className="font-bold uppercase tracking-wider">
                    {localLayout.primaryFirstDisplay === 'fresh_catch' ? '● CURRENTLY ACTIVE FIRST' : 'Click to Set First'}
                  </span>
                </div>
              </div>

              {/* Card 2: Most Ordered Seafood First */}
              <div 
                onClick={() => handleSelectFirstDisplay('most_ordered')}
                className={`p-5 rounded-2xl border-2 transition-all cursor-pointer relative overflow-hidden group ${
                  localLayout.primaryFirstDisplay === 'most_ordered'
                    ? 'bg-red-950/60 border-rose-500 ring-4 ring-rose-500/20 shadow-lg shadow-red-950/50'
                    : 'bg-slate-800/60 border-slate-700/80 hover:border-rose-500/50 opacity-80 hover:opacity-100'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black ${
                      localLayout.primaryFirstDisplay === 'most_ordered' ? 'bg-[#E7180B] text-white shadow-md' : 'bg-slate-700 text-red-400'
                    }`}>
                      <Flame className="w-6 h-6 fill-current" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-extrabold text-base text-white">Most Ordered Seafood</h4>
                        <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-black uppercase">
                          🔥 Bestsellers
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-0.5">
                        Shows top-rated and highest-volume bestselling customer favorites first.
                      </p>
                    </div>
                  </div>

                  {localLayout.primaryFirstDisplay === 'most_ordered' && (
                    <div className="w-6 h-6 rounded-full bg-rose-500 text-white flex items-center justify-center shrink-0 shadow-sm">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-rose-500/20 flex items-center justify-between text-[11px] text-rose-200/90 font-medium">
                  <span>Display Position: <strong>#1 In Product Sessions</strong></span>
                  <span className="font-bold uppercase tracking-wider">
                    {localLayout.primaryFirstDisplay === 'most_ordered' ? '● CURRENTLY ACTIVE FIRST' : 'Click to Set First'}
                  </span>
                </div>
              </div>

            </div>
          </div>

          {/* Section 2: Complete Homepage Session Sequence & Details */}
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 sm:p-8 border border-slate-100 dark:border-slate-700/60 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Detailed Homepage Sections Sequence & Configuration
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Drag or use the Move Up / Down arrows to customize the exact display order of all storefront homepage sessions.
                </p>
              </div>

              <span className="text-xs font-bold text-slate-400 dark:text-slate-500">
                {localLayout.sectionOrder.length} Configurable Sections
              </span>
            </div>

            {/* List of sections with drag/move, toggle visibility, and in-place field editing */}
            <div className="space-y-3">
              {localLayout.sectionOrder.map((sectionId, index) => {
                const meta = getSectionMeta(sectionId);
                const Icon = meta.icon;
                const sectionData = localLayout.sections[sectionId] || {
                  badge: meta.tag,
                  title: meta.name,
                  subtitle: '',
                  isVisible: true,
                  itemLimit: 4
                };

                return (
                  <div
                    key={sectionId}
                    className={`rounded-2xl border transition-all p-4 sm:p-5 ${
                      sectionData.isVisible 
                        ? 'bg-slate-50/70 dark:bg-slate-900/60 border-slate-200/80 dark:border-slate-700' 
                        : 'bg-slate-100/50 dark:bg-slate-950/40 border-slate-200/50 dark:border-slate-800 opacity-60'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      
                      {/* Left: Position Badge, Icon, Name */}
                      <div className="flex items-center gap-3">
                        <div className="flex flex-col items-center justify-center w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-800 font-black text-xs text-slate-700 dark:text-slate-300 shrink-0">
                          #{index + 1}
                        </div>

                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${meta.bg}`}>
                          <Icon className={`w-5 h-5 ${meta.color}`} />
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-black text-sm text-slate-900 dark:text-white">{meta.name}</h4>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                              {meta.tag}
                            </span>
                            {sectionId === 'fresh_catch' && localLayout.primaryFirstDisplay === 'fresh_catch' && (
                              <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-cyan-100 text-cyan-800 dark:bg-cyan-900/60 dark:text-cyan-300">
                                FIRST DISPLAY
                              </span>
                            )}
                            {sectionId === 'most_ordered' && localLayout.primaryFirstDisplay === 'most_ordered' && (
                              <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-red-100 text-red-800 dark:bg-red-900/60 dark:text-red-300">
                                FIRST DISPLAY
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            Status: <strong className={sectionData.isVisible ? "text-emerald-500" : "text-rose-500"}>{sectionData.isVisible ? "Visible on Storefront" : "Hidden"}</strong>
                          </p>
                        </div>
                      </div>

                      {/* Middle: In-place editable badge, title & item limit */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs flex-1 lg:max-w-xl">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 mb-0.5">Section Badge</label>
                          <input
                            type="text"
                            value={sectionData.badge || ''}
                            onChange={e => {
                              const val = e.target.value;
                              setLocalLayout(prev => ({
                                ...prev,
                                sections: {
                                  ...prev.sections,
                                  [sectionId]: {
                                    ...prev.sections[sectionId],
                                    badge: val
                                  }
                                }
                              }));
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 mb-0.5">Display Title</label>
                          <input
                            type="text"
                            value={sectionData.title || ''}
                            onChange={e => {
                              const val = e.target.value;
                              setLocalLayout(prev => ({
                                ...prev,
                                sections: {
                                  ...prev.sections,
                                  [sectionId]: {
                                    ...prev.sections[sectionId],
                                    title: val
                                  }
                                }
                              }));
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 mb-0.5">Item Limit</label>
                          <select
                            value={sectionData.itemLimit || 4}
                            onChange={e => {
                              const val = Number(e.target.value);
                              setLocalLayout(prev => ({
                                ...prev,
                                sections: {
                                  ...prev.sections,
                                  [sectionId]: {
                                    ...prev.sections[sectionId],
                                    itemLimit: val
                                  }
                                }
                              }));
                            }}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-semibold"
                          >
                            <option value={3}>3 Items</option>
                            <option value={4}>4 Items (Default)</option>
                            <option value={6}>6 Items</option>
                            <option value={8}>8 Items</option>
                            <option value={12}>12 Items</option>
                          </select>
                        </div>
                      </div>

                      {/* Right: Actions (Move Up, Move Down, Toggle Visibility) */}
                      <div className="flex items-center gap-1.5 self-end lg:self-center shrink-0">
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() => handleMoveSection(index, 'up')}
                          className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                            index === 0 
                              ? 'border-slate-200 dark:border-slate-800 text-slate-300 dark:text-slate-700 cursor-not-allowed' 
                              : 'border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
                          }`}
                          title="Move section higher"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          disabled={index === localLayout.sectionOrder.length - 1}
                          onClick={() => handleMoveSection(index, 'down')}
                          className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                            index === localLayout.sectionOrder.length - 1 
                              ? 'border-slate-200 dark:border-slate-800 text-slate-300 dark:text-slate-700 cursor-not-allowed' 
                              : 'border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
                          }`}
                          title="Move section lower"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleVisibility(sectionId)}
                          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                            sectionData.isVisible
                              ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100'
                              : 'border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200'
                          }`}
                          title={sectionData.isVisible ? "Hide section from customer storefront" : "Show section on customer storefront"}
                        >
                          {sectionData.isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                          <span>{sectionData.isVisible ? 'Visible' : 'Hidden'}</span>
                        </button>
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Actions Bar */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-3">
              <p className="text-xs text-slate-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Changes will take immediate effect on the customer storefront homepage.</span>
              </p>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleSaveAllLayout}
                  className="px-6 py-2.5 rounded-xl bg-[#E7180B] hover:bg-[#C51105] text-white text-xs font-black shadow-md shadow-[#E7180B]/20 transition-all cursor-pointer flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  <span>Apply & Save Homepage Layout</span>
                </button>
              </div>
            </div>

          </div>

          {/* Section 3: Live Visual Layout Preview */}
          <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <LayoutTemplate className="w-5 h-5 text-[#0097A7]" />
                <h4 className="font-extrabold text-base text-white">Live Storefront Sequence Simulation</h4>
              </div>
              <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">
                Simulated Top-to-Bottom Flow
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 pt-2">
              {localLayout.sectionOrder.map((sectionId, idx) => {
                const meta = getSectionMeta(sectionId);
                const Icon = meta.icon;
                const isVis = localLayout.sections[sectionId]?.isVisible ?? true;

                return (
                  <div
                    key={sectionId}
                    className={`p-3.5 rounded-2xl border flex flex-col justify-between space-y-3 transition-all ${
                      isVis 
                        ? 'bg-slate-800/90 border-slate-700 text-white shadow-sm' 
                        : 'bg-slate-900/40 border-slate-800 text-slate-600 opacity-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="w-6 h-6 rounded-lg bg-slate-700 text-slate-300 font-black text-[10px] flex items-center justify-center">
                        #{idx + 1}
                      </span>
                      <Icon className={`w-4 h-4 ${isVis ? meta.color : 'text-slate-600'}`} />
                    </div>

                    <div>
                      <p className="font-bold text-xs leading-tight">{meta.name}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{meta.tag}</p>
                    </div>

                    <div className="pt-2 border-t border-slate-700/60 text-[9px] font-extrabold uppercase tracking-wider">
                      {isVis ? (
                        <span className="text-emerald-400">● Active</span>
                      ) : (
                        <span className="text-slate-500">○ Hidden</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}

      {/* TAB 2: HERO SLIDERS & BANNERS */}
      {activeTab === 'banners' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {banners.map(b => (
              <div key={b.id} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700/60 overflow-hidden shadow-xs p-4">
                <div className="h-40 rounded-xl overflow-hidden mb-3 relative">
                  <img src={b.image} alt={b.title} className="w-full h-full object-cover" />
                  <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full bg-slate-900/80 text-white text-[10px] font-bold">
                    {b.type}
                  </span>
                </div>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white">{b.title}</h4>
                <p className="text-xs text-slate-500 mt-1">{b.subtitle}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: CUSTOMER FAQS */}
      {activeTab === 'faqs' && (
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/60 space-y-4">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">Customer FAQs</h3>
          <div className="space-y-3">
            {faqs.map(faq => (
              <div key={faq.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700 space-y-1">
                <h5 className="font-bold text-xs text-slate-900 dark:text-white">{faq.question}</h5>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: SEO SETTINGS */}
      {activeTab === 'seo' && (
        <form onSubmit={handleSaveSEO} className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/60 space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Meta Title</label>
            <input
              type="text"
              value={seoState.metaTitle}
              onChange={e => setSeoState({ ...seoState, metaTitle: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white font-medium"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Meta Description</label>
            <textarea
              rows={3}
              value={seoState.metaDescription}
              onChange={e => setSeoState({ ...seoState, metaDescription: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">SEO Keywords (Comma separated)</label>
            <input
              type="text"
              value={seoState.keywords}
              onChange={e => setSeoState({ ...seoState, keywords: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#E7180B] hover:bg-[#C51105] text-white font-bold shadow-md cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save SEO Settings</span>
            </button>
          </div>
        </form>
      )}

      {/* TAB 5: CONTACT & SOCIAL */}
      {activeTab === 'contact' && (
        <form onSubmit={handleSaveContact} className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/60 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Toll-Free Phone</label>
              <input
                type="text"
                value={contactState.phone}
                onChange={e => setContactState({ ...contactState, phone: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Support Email</label>
              <input
                type="text"
                value={contactState.email}
                onChange={e => setContactState({ ...contactState, email: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">HQ Harbour Address</label>
            <input
              type="text"
              value={contactState.address}
              onChange={e => setContactState({ ...contactState, address: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#E7180B] hover:bg-[#C51105] text-white font-bold shadow-md cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Contact Info</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

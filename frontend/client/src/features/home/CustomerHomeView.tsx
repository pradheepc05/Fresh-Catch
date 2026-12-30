import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  ArrowRight, 
  ShieldCheck, 
  Truck, 
  Snowflake, 
  Star, 
  Award, 
  Flame, 
  Utensils, 
  Clock, 
  ChevronRight, 
  Heart, 
  Sparkles,
  ShoppingBag
} from 'lucide-react';
import { useCustomer } from '@client/hooks/CustomerContext';
import { CustomerProductCard } from '@client/components/CustomerProductCard';
import { INITIAL_CATEGORIES } from '@fresh-catch/shared/constants/mockData';
import { HomeSectionId } from '@fresh-catch/shared/types';

export const CustomerHomeView: React.FC = () => {
  const { 
    setActiveTab, 
    setSelectedCategory, 
    setSelectedFreshness, 
    language, 
    products, 
    categories, 
    flashSaleOffer,
    homeLayout
  } = useCustomer();

  // Flash sale countdown timer initialized from admin configured offer
  const [timeLeft, setTimeLeft] = useState({ 
    hours: flashSaleOffer?.hours ?? 1, 
    minutes: flashSaleOffer?.minutes ?? 48, 
    seconds: flashSaleOffer?.seconds ?? 32 
  });

  useEffect(() => {
    setTimeLeft({
      hours: flashSaleOffer?.hours ?? 1,
      minutes: flashSaleOffer?.minutes ?? 48,
      seconds: flashSaleOffer?.seconds ?? 32
    });
  }, [flashSaleOffer]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const freshCatchLimit = homeLayout?.sections?.fresh_catch?.itemLimit || 4;
  const mostOrderedLimit = homeLayout?.sections?.most_ordered?.itemLimit || 4;

  const freshCatchProducts = (products || [])
    .filter(p => p.freshnessStatus === 'Fresh Catch Today')
    .slice(0, freshCatchLimit);

  const mostOrderedProducts = (products || [])
    .filter(p => p.isBestSeller && !freshCatchProducts.some(f => f.id === p.id))
    .concat((products || []).filter(p => p.isBestSeller))
    .filter((v, i, a) => a.findIndex(t => t.id === v.id) === i)
    .slice(0, mostOrderedLimit);

  // Fallback if products are empty or best seller count is small
  const displayMostOrdered = mostOrderedProducts.length > 0 
    ? mostOrderedProducts 
    : (products || []).slice(0, mostOrderedLimit);

  // Render individual sections
  const renderCategoriesSection = () => {
    const sectionConfig = homeLayout?.sections?.categories;
    if (sectionConfig && !sectionConfig.isVisible) return null;

    const catLimit = sectionConfig?.itemLimit || 6;
    const catList = (categories && categories.length > 0 ? categories : INITIAL_CATEGORIES).slice(0, catLimit);

    return (
      <div key="categories" className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-black uppercase text-[#15803D] tracking-wider">
              {sectionConfig?.badge || 'Fresh Selection'}
            </span>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white">
              {sectionConfig?.title || 'Seafood Categories'}
            </h2>
          </div>
          <button 
            onClick={() => {
              setSelectedCategory('All');
              setSelectedFreshness('All');
              setActiveTab('shop');
            }}
            className="text-xs font-extrabold text-[#15803D] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>View All</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {catList.map(cat => {
            const count = (products || []).filter(p => p.category?.toLowerCase() === cat.name.toLowerCase()).length;
            return (
              <div
                key={cat.id}
                onClick={() => {
                  setSelectedCategory(cat.name);
                  setActiveTab('shop');
                }}
                className="bg-white dark:bg-slate-800/80 p-2.5 sm:p-3 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 hover:border-[#15803D] text-center space-y-1 hover:shadow-md transition-all duration-300 group cursor-pointer"
              >
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl mx-auto overflow-hidden bg-slate-100 dark:bg-slate-900 group-hover:scale-105 transition-transform">
                  <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
                </div>
                <h3 className="font-extrabold text-[11px] sm:text-xs text-slate-900 dark:text-white group-hover:text-[#15803D] transition-colors leading-tight">{cat.name}</h3>
                <p className="text-[9px] text-slate-400 font-medium">{count} Items</p>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderFlashSaleSection = () => {
    const sectionConfig = homeLayout?.sections?.flash_sale;
    if (sectionConfig && !sectionConfig.isVisible) return null;
    if (!flashSaleOffer?.isActive) return null;

    return (
      <div 
        key="flash_sale"
        onClick={() => {
          setSelectedFreshness('Fresh Catch Today');
          setActiveTab('shop');
        }}
        className="bg-gradient-to-r from-[#15803D] to-[#14532D] rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden animate-fadeIn cursor-pointer hover:opacity-95 transition-opacity"
      >
        <div className="space-y-2 z-10 max-w-2xl">
          <span className="px-3 py-1 rounded-full bg-yellow-400 text-slate-900 text-xs font-black uppercase tracking-wider inline-flex items-center gap-1.5 shadow-sm">
            <Flame className="w-3.5 h-3.5 fill-slate-900" />
            <span>{flashSaleOffer.badge || "TODAY'S HARBOR FLASH SALE"}</span>
          </span>
          <h3 className="text-2xl sm:text-3xl font-black">{flashSaleOffer.title}</h3>
          <p className="text-xs text-white/90 leading-relaxed">{flashSaleOffer.subtitle}</p>
        </div>

        {/* Countdown Timer */}
        <div className="flex items-center gap-3 z-10 shrink-0">
          <div className="bg-slate-900/60 backdrop-blur-md px-4 py-2.5 rounded-2xl text-center border border-white/20 shadow-md">
            <span className="text-2xl font-black block leading-none">{String(timeLeft.hours).padStart(2, '0')}</span>
            <span className="text-[9px] text-slate-300 font-bold uppercase">Hours</span>
          </div>
          <span className="text-2xl font-black text-yellow-400">:</span>
          <div className="bg-slate-900/60 backdrop-blur-md px-4 py-2.5 rounded-2xl text-center border border-white/20 shadow-md">
            <span className="text-2xl font-black block leading-none">{String(timeLeft.minutes).padStart(2, '0')}</span>
            <span className="text-[9px] text-slate-300 font-bold uppercase">Mins</span>
          </div>
          <span className="text-2xl font-black text-yellow-400">:</span>
          <div className="bg-slate-900/60 backdrop-blur-md px-4 py-2.5 rounded-2xl text-center border border-white/20 shadow-md">
            <span className="text-2xl font-black text-yellow-300 block leading-none">{String(timeLeft.seconds).padStart(2, '0')}</span>
            <span className="text-[9px] text-slate-300 font-bold uppercase">Secs</span>
          </div>
        </div>
      </div>
    );
  };

  const renderFreshCatchSection = () => {
    const sectionConfig = homeLayout?.sections?.fresh_catch;
    if (sectionConfig && !sectionConfig.isVisible) return null;

    return (
      <div key="fresh_catch" className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-black uppercase text-[#15803D] tracking-wider flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-[#15803D]" />
              <span>{sectionConfig?.badge || 'DIRECT FROM PARANGIPETTAI HARBOUR'}</span>
            </span>
            <h2 
              onClick={() => {
                setSelectedFreshness('Fresh Catch Today');
                setActiveTab('shop');
              }}
              className="text-2xl font-black text-slate-900 dark:text-white cursor-pointer hover:text-[#15803D] transition-colors"
            >
              {sectionConfig?.title || 'Fresh Catch Today'}
            </h2>
            {sectionConfig?.subtitle && (
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{sectionConfig.subtitle}</p>
            )}
          </div>
          <button 
            onClick={() => {
              setSelectedFreshness('Fresh Catch Today');
              setActiveTab('shop');
            }}
            className="text-xs font-extrabold text-[#15803D] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>Explore Catalog</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {freshCatchProducts.map(product => (
            <CustomerProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    );
  };

  const renderMostOrderedSection = () => {
    const sectionConfig = homeLayout?.sections?.most_ordered;
    if (sectionConfig && !sectionConfig.isVisible) return null;

    return (
      <div key="most_ordered" className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-black uppercase text-[#15803D] tracking-wider flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-[#15803D]" />
              <span>{sectionConfig?.badge || 'POPULAR & TOP RATED'}</span>
            </span>
            <h2 
              onClick={() => {
                setSelectedCategory('All');
                setSelectedFreshness('All');
                setActiveTab('shop');
              }}
              className="text-2xl font-black text-slate-900 dark:text-white cursor-pointer hover:text-[#15803D] transition-colors"
            >
              {sectionConfig?.title || 'Most Ordered Seafood'}
            </h2>
            {sectionConfig?.subtitle && (
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{sectionConfig.subtitle}</p>
            )}
          </div>
          <button 
            onClick={() => {
              setSelectedCategory('All');
              setSelectedFreshness('All');
              setActiveTab('shop');
            }}
            className="text-xs font-extrabold text-[#15803D] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>View All</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {displayMostOrdered.map(product => (
            <CustomerProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    );
  };

  const renderHarborPromiseSection = () => {
    const sectionConfig = homeLayout?.sections?.harbor_promise;
    if (sectionConfig && !sectionConfig.isVisible) return null;

    return (
      <div key="harbor_promise" className="bg-[#14532D] text-white rounded-3xl p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-black uppercase text-emerald-200 tracking-wider">
              {sectionConfig?.badge || 'Parangipettai Harbour Direct'}
            </span>
            <h2 className="text-2xl font-black text-white">
              {sectionConfig?.title || 'Our Fresh Seafood Guarantee'}
            </h2>
            <p className="text-xs text-emerald-100/80 mt-1">
              {sectionConfig?.subtitle || 'Directly caught by morning boats, tested 0% chemical preservative, and express delivered to your kitchen.'}
            </p>
          </div>
          <button 
            onClick={() => {
              setSelectedCategory('All');
              setSelectedFreshness('All');
              setActiveTab('shop');
            }}
            className="px-5 py-2.5 rounded-xl bg-[#15803D] hover:bg-emerald-600 text-white text-xs font-black transition-colors self-start cursor-pointer"
          >
            Shop Seafood Now
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white/10 p-5 rounded-2xl border border-white/10 space-y-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-black">
              01
            </div>
            <h3 className="font-extrabold text-sm text-white">04:30 AM Morning Boat Catch</h3>
            <p className="text-xs text-slate-400">Sourced live every morning directly from Parangipettai fishermen boats with zero middleman delays.</p>
          </div>

          <div className="bg-white/10 p-5 rounded-2xl border border-white/10 space-y-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-black">
              02
            </div>
            <h3 className="font-extrabold text-sm text-white">Formalin & Chemical Free</h3>
            <p className="text-xs text-slate-400">Strict quality testing ensures 100% natural seafood stored exclusively in insulated gel ice containers.</p>
          </div>

          <div className="bg-white/10 p-5 rounded-2xl border border-white/10 space-y-2">
            <div className="w-10 h-10 rounded-xl bg-white/10 text-emerald-200 flex items-center justify-center font-black">
              03
            </div>
            <h3 className="font-extrabold text-sm text-white">₹10/KM Express Delivery</h3>
            <p className="text-xs text-slate-400">Calculated transparently at ₹10 per km directly from the Parangipettai harbour hub to your doorstep.</p>
          </div>
        </div>
      </div>
    );
  };

  const renderSectionById = (sectionId: HomeSectionId) => {
    switch (sectionId) {
      case 'categories':
        return renderCategoriesSection();
      case 'flash_sale':
        return renderFlashSaleSection();
      case 'fresh_catch':
        return renderFreshCatchSection();
      case 'most_ordered':
        return renderMostOrderedSection();
      case 'harbor_promise':
        return renderHarborPromiseSection();
      default:
        return null;
    }
  };

  const sectionOrder: HomeSectionId[] = homeLayout?.sectionOrder || [
    'categories', 
    'flash_sale', 
    'fresh_catch', 
    'most_ordered', 
    'harbor_promise'
  ];

  return (
    <div className="space-y-12 pb-12 animate-fadeIn">
      
      {/* Hero Banner Section */}
      <div className="relative rounded-3xl overflow-hidden bg-[#14532D] shadow-2xl text-white">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&q=80&w=1600" 
            alt="Seafood Background"
            className="w-full h-full object-cover opacity-40 scale-105 transition-transform duration-1000"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#14532D] via-[#14532D]/80 to-transparent" />
        </div>

        <div className="relative z-10 max-w-2xl p-8 sm:p-12 lg:p-16 space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#15803D]/30 border border-[#15803D]/60 text-emerald-200 text-xs font-black uppercase tracking-wider backdrop-blur-md">
            <Zap className="w-3.5 h-3.5 text-yellow-300 animate-pulse" />
            <span>{language === 'ta' ? 'இன்றைய காலை துறைமுக புது வரவு' : 'Parangipettai Morning Harbor Catch • 0% Chemicals'}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight text-white">
            {language === 'ta' ? (
              <>கடலிலிருந்து <span className="text-emerald-200">நேரடியாக</span> உங்கள் சமையலறைக்கு!</>
            ) : (
              <>From Ocean Boats <span className="text-emerald-200">Directly</span> To Your Kitchen!</>
            )}
          </h1>

          <p className="text-sm sm:text-base text-slate-300 font-medium leading-relaxed max-w-xl">
            100% wild-caught Seer Fish, Tiger Prawns, and Live Mud Crabs sourced daily at 04:30 AM from Parangipettai Harbour. Cleaned, sliced, and express delivered in insulated cold bags.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={() => {
                setSelectedFreshness('Fresh Catch Today');
                setActiveTab('shop');
              }}
              className="px-8 py-4 rounded-2xl bg-gradient-to-r from-[#15803D] to-[#14532D] hover:opacity-95 text-white font-black text-sm shadow-xl shadow-[#15803D]/30 flex items-center gap-2 transition-all cursor-pointer transform hover:-translate-y-0.5"
            >
              <span>{language === 'ta' ? 'இப்போதே மீன் வாங்க' : 'Order Today\'s Fresh Catch'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => setActiveTab('categories')}
              className="px-6 py-4 rounded-2xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white font-bold text-sm transition-all cursor-pointer"
            >
              <span>{language === 'ta' ? 'வகைகளைப் பார்க்க' : 'Browse Categories'}</span>
            </button>
          </div>

          {/* Quick Badges */}
          <div className="pt-6 border-t border-white/10 grid grid-cols-3 gap-4 text-xs font-bold text-slate-300">
            <div className="flex items-center gap-2">
              <Snowflake className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>0-4°C Cold Chain</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Formalin Free</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>90 Mins Express</span>
            </div>
          </div>
        </div>
      </div>

      {/* Dynamically Rendered Homepage Sections in Admin Configured Order */}
      {sectionOrder.map(sectionId => (
        <React.Fragment key={sectionId}>
          {renderSectionById(sectionId)}
        </React.Fragment>
      ))}

    </div>
  );
};

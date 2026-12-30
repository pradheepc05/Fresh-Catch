import React from 'react';
import { 
  ShieldCheck, 
  Award, 
  Snowflake, 
  Anchor, 
  CheckCircle2, 
  Users 
} from 'lucide-react';

export const CustomerAboutView: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-12 animate-fadeIn">
      
      {/* Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-[#14532D] text-white shadow-2xl p-8 sm:p-12 text-center space-y-4">
        <div className="absolute inset-0 opacity-30">
          <img src="https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&q=80&w=1200" alt="Harbour" className="w-full h-full object-cover" />
        </div>
        <div className="relative z-10 max-w-2xl mx-auto space-y-3">
          <span className="px-3 py-1 rounded-full bg-[#15803D] text-white text-xs font-black uppercase tracking-wider">
            Our Ocean Legacy
          </span>
          <h1 className="text-3xl sm:text-4xl font-black">The Story Behind Fresh Catch</h1>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Founded by fresh catch with generations of deep-sea fishing heritage at Parangipettai Harbour. Our mission is to eliminate artificial preservatives, middleman delays, and deliver unadulterated ocean seafood directly to every household.
          </p>
        </div>
      </div>

      {/* Core Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-700/80 space-y-3 shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-[#15803D]/10 text-[#15803D] flex items-center justify-center">
            <Anchor className="w-6 h-6" />
          </div>
          <h3 className="font-extrabold text-base text-slate-900 dark:text-white">04:30 AM Daily Boats</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Our daily morning boats return directly to Parangipettai harbour at dawn. The catch is inspected, graded, and sorted within minutes.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-700/80 space-y-3 shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-[#15803D]/10 text-[#15803D] flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h3 className="font-extrabold text-base text-slate-900 dark:text-white">100% Chemical Free</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            We strictly test for Formalin, Ammonia, and heavy metals. We use only food-grade crushed ice and natural cold storage.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-700/80 space-y-3 shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-[#15803D]/10 text-[#15803D] flex items-center justify-center">
            <Snowflake className="w-6 h-6" />
          </div>
          <h3 className="font-extrabold text-base text-slate-900 dark:text-white">Insulated Cold Chain</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            From harbour sorting tables to rider delivery boxes, temperature is maintained between 0°C and 4°C at all times.
          </p>
        </div>
      </div>

    </div>
  );
};

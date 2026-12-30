import React from 'react';
import { 
  ShieldCheck, 
  Truck, 
  Snowflake, 
  Award, 
  MapPin, 
  PhoneCall, 
  Mail, 
  Heart
} from 'lucide-react';

export const CustomerFooter: React.FC = () => {

  return (
    <footer className="bg-[#14532D] text-emerald-50 pt-12 pb-8 border-t border-emerald-900">
      {/* Guarantees Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 border-b border-emerald-900">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div className="flex flex-col items-center space-y-2 p-4 rounded-2xl bg-white/5 border border-white/10">
            <div className="w-12 h-12 rounded-2xl bg-white/10 text-emerald-200 flex items-center justify-center">
              <Snowflake className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-white text-xs">100% Cold Chain Maintained</h4>
            <p className="text-[11px] text-emerald-100/70">Stored & shipped at 0°C to 4°C with insulated ice packs.</p>
          </div>

          <div className="flex flex-col items-center space-y-2 p-4 rounded-2xl bg-white/5 border border-white/10">
            <div className="w-12 h-12 rounded-2xl bg-white/10 text-emerald-200 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-white text-xs">Zero Chemicals & Formalin</h4>
            <p className="text-[11px] text-emerald-100/70">100% natural, preservative-free fresh harbor catch.</p>
          </div>

          <div className="flex flex-col items-center space-y-2 p-4 rounded-2xl bg-white/5 border border-white/10">
            <div className="w-12 h-12 rounded-2xl bg-white/10 text-emerald-200 flex items-center justify-center">
              <Truck className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-white text-xs">90 Mins Express Delivery</h4>
            <p className="text-[11px] text-emerald-100/70">Guaranteed morning catch delivered directly to your doorstep.</p>
          </div>

          <div className="flex flex-col items-center space-y-2 p-4 rounded-2xl bg-white/5 border border-white/10">
            <div className="w-12 h-12 rounded-2xl bg-white/10 text-emerald-200 flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-white text-xs">Expert Custom Cuts</h4>
            <p className="text-[11px] text-emerald-100/70">Cleaned, gutted, scaled, or boneless fillets ready to cook.</p>
          </div>
        </div>
      </div>

      {/* Main Footer Info */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          
          {/* Brand Info */}
          <div className="space-y-3 max-w-xl">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <div className="w-11 h-11 rounded-xl bg-white p-0.5 flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                <img
                  src="/fresh-catch-logo.webp"
                  alt="Fresh Catch Seafood"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="font-black text-lg text-white">FRESH CATCH</span>
            </div>
            <p className="text-xs text-emerald-100/70 leading-relaxed">
              Founded by Fresh Catch from Parangipettai Fishing Port, delivering fresh, wild-caught ocean fish, prawns, and mud crabs directly from daily morning boats to your doorstep.
            </p>
          </div>

          {/* Contact Details */}
          <div className="text-xs space-y-2 text-emerald-100/70">
            <p className="flex items-center justify-center md:justify-start gap-2">
              <MapPin className="w-4 h-4 text-emerald-200 shrink-0" />
              <span>Parangipettai Fishing Port, Parangipettai, Cuddalore, Tamil Nadu 608502</span>
            </p>
            <p className="flex items-center justify-center md:justify-start gap-2">
              <PhoneCall className="w-4 h-4 text-emerald-200 shrink-0" />
              <span>+91 91280 12005</span>
            </p>
            <p className="flex items-center justify-center md:justify-start gap-2">
              <Mail className="w-4 h-4 text-emerald-200 shrink-0" />
              <span>freshcatcheafood@gmail.com</span>
            </p>
          </div>

        </div>
      </div>

      {/* Copyright Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 border-t border-emerald-900 text-center text-xs text-emerald-100/60 flex flex-col sm:flex-row items-center justify-between gap-2">
        <p>© 2026 Fresh Catch Private Limited. All Rights Reserved.</p>
        <p className="flex items-center justify-center gap-1">
          <span>Crafted with</span>
          <Heart className="w-3.5 h-3.5 text-[#15803D] fill-[#15803D]" />
          <span>for Seafood Lovers</span>
        </p>
      </div>
    </footer>
  );
};

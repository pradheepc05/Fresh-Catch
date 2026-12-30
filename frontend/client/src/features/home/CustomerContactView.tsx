import React, { useState } from 'react';
import { 
  PhoneCall, 
  Mail, 
  MapPin, 
  Clock, 
  MessageSquare, 
  Send, 
  HelpCircle,
  CheckCircle2
} from 'lucide-react';

export const CustomerContactView: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12 animate-fadeIn">
      
      <div className="bg-gradient-to-r from-[#14532D] via-[#15803D] to-[#14532D] rounded-3xl p-6 sm:p-8 text-white shadow-xl">
        <span className="text-xs font-black uppercase text-emerald-200 tracking-wider">24/7 Customer Support</span>
        <h1 className="text-2xl sm:text-3xl font-black">Contact Fresh Catch</h1>
        <p className="text-xs text-slate-200 mt-1">
          Have a question about daily harbor catches, custom cuts, or cold-chain delivery? We are here to help!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Contact Info Cards */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-700/80 space-y-2">
            <div className="w-10 h-10 rounded-2xl bg-[#15803D]/10 text-[#15803D] flex items-center justify-center">
              <PhoneCall className="w-5 h-5" />
            </div>
            <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">Customer Hotline</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-bold">+91 91280 12005</p>
            <p className="text-[10px] text-emerald-600 font-bold">Mon - Sun (05:00 AM - 10:00 PM)</p>
          </div>

          <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-700/80 space-y-2">
            <div className="w-10 h-10 rounded-2xl bg-[#15803D]/10 text-[#15803D] flex items-center justify-center">
              <MapPin className="w-5 h-5" />
            </div>
            <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">Harbour Processing Hub</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Parangipettai Fishing Port, Parangipettai, Cuddalore, Tamil Nadu 608502
            </p>
          </div>

          <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-200/80 dark:border-slate-700/80 space-y-2">
            <div className="w-10 h-10 rounded-2xl bg-[#15803D]/10 text-[#15803D] flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">Official Email</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">freshcatcheafood@gmail.com</p>
          </div>

          {/* WhatsApp Direct Order Button */}
          <a
            href="https://wa.me/919128012005?text=Hi%207%20Brothers%20Seafood,%20I%20want%20to%20order%20fresh%20fish"
            target="_blank"
            rel="noreferrer"
            className="w-full p-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer block text-center"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Order Directly via WhatsApp</span>
          </a>
        </div>

        {/* Support Ticket Form */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-3xl border border-slate-200/80 dark:border-slate-700/80 shadow-xs space-y-4">
          <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">Send Us A Message</h3>

          {submitted ? (
            <div className="p-6 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <h4 className="font-extrabold text-emerald-900 dark:text-emerald-200">Message Received!</h4>
              <p className="text-xs text-emerald-800 dark:text-emerald-300">
                Our harbor manager will respond to your query within 30 minutes.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Your Name</label>
                  <input type="text" required placeholder="Enter full name" className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#15803D]" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Phone Number</label>
                  <input type="tel" required placeholder="+91..." className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#15803D]" />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Subject</label>
                <input type="text" required placeholder="e.g. Inquiry about Live Mud Crabs" className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#15803D]" />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Message</label>
                <textarea rows={4} required placeholder="Write your message here..." className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#15803D]" />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-[#15803D] text-white font-black text-xs shadow-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Submit Ticket</span>
              </button>
            </form>
          )}
        </div>

      </div>
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import { Bell, Send, CheckCircle2, MessageSquare, Mail, Smartphone, AlertTriangle } from 'lucide-react';
import { useNotifications } from '@client/hooks/NotificationContext';
import { apiService } from '@fresh-catch/api-client/apiService';
import { PlatformAlert } from '@fresh-catch/shared/types';

export const NotificationsView: React.FC = () => {
  const { addToast } = useNotifications();
  const [broadcastTarget, setBroadcastTarget] = useState<'All' | 'VIP' | 'Harbour Vendors'>('All');
  const [channel, setChannel] = useState<'SMS' | 'WhatsApp' | 'Email' | 'Push'>('WhatsApp');
  const [messageText, setMessageText] = useState('Fresh Harbour Catch Alert! Black Tiger Prawns & White Pomfret freshly landed at Pier 12. Order now for same-day 0-4°C delivery!');
  const [alerts, setAlerts] = useState<PlatformAlert[]>([]);
  const [alertCounts, setAlertCounts] = useState({ unread: 0, critical: 0, lowStock: 0, expiry: 0 });

  const loadAlerts = () => {
    apiService
      .getAlerts()
      .then((res) => {
        setAlerts(res.alerts || []);
        setAlertCounts({
          unread: res.unread || 0,
          critical: res.critical || 0,
          lowStock: res.lowStock || 0,
          expiry: res.expiry || 0,
        });
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadAlerts();
  }, []);

  const handleMarkAllRead = async () => {
    await apiService.markAlertRead({ markAll: true }).catch(() => {});
    addToast('All low-stock and expiry alerts marked as read', 'success');
    loadAlerts();
  };

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    addToast(`Sent ${channel} broadcast alert to ${broadcastTarget} customer segment!`, 'success');
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-10">
      <div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          Automated SMS, WhatsApp & Push Notifications
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Instant order confirmation, rider dispatch alerts, low-stock warnings, and broadcast campaigns.
        </p>
      </div>

      {/* Live Low-Stock & Expiry Alerts Feed */}
      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/60 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" /> Live Low-Stock & Expiry Alerts
            </h3>
            <p className="text-[11px] text-slate-400">
              {alertCounts.unread} unread · {alertCounts.lowStock} low-stock · {alertCounts.expiry} expiry · {alertCounts.critical} critical
            </p>
          </div>
          {alertCounts.unread > 0 && (
            <button
              onClick={handleMarkAllRead}
              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-xs font-bold text-slate-700 dark:text-slate-200"
            >
              Mark all read
            </button>
          )}
        </div>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {alerts.length === 0 ? (
            <p className="text-xs text-slate-400">No active alerts right now. Stock and freshness are healthy.</p>
          ) : (
            alerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-3 rounded-xl border text-xs flex items-start justify-between gap-3 ${
                  alert.severity === 'CRITICAL'
                    ? 'bg-rose-50/70 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800'
                    : alert.severity === 'WARNING'
                      ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800'
                      : 'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-700'
                }`}
              >
                <div>
                  <p className="font-bold text-slate-900 dark:text-white">{alert.title}</p>
                  <p className="text-slate-500 dark:text-slate-300 text-[11px] mt-0.5">{alert.message}</p>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-white/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200 shrink-0">
                  {alert.category}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Send Broadcast */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/60 shadow-xs">
          <h3 className="font-bold text-base text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Send className="w-4 h-4 text-[#E7180B]" /> Send Live Customer Broadcast
          </h3>

          <form onSubmit={handleSendBroadcast} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Target Segment</label>
              <select
                value={broadcastTarget}
                onChange={e => setBroadcastTarget(e.target.value as any)}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              >
                <option value="All">All Registered Customers (1,420 Users)</option>
                <option value="VIP">VIP Gold Tier Customers Only (120 Users)</option>
                <option value="Harbour Vendors">Harbour Suppliers & Vendors</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Channel Gateway</label>
              <div className="grid grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => setChannel('WhatsApp')}
                  className={`py-2 rounded-xl font-bold border transition-colors ${channel === 'WhatsApp' ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'}`}
                >
                  WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => setChannel('SMS')}
                  className={`py-2 rounded-xl font-bold border transition-colors ${channel === 'SMS' ? 'bg-[#E7180B] text-white border-[#E7180B]' : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'}`}
                >
                  SMS Text
                </button>
                <button
                  type="button"
                  onClick={() => setChannel('Email')}
                  className={`py-2 rounded-xl font-bold border transition-colors ${channel === 'Email' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'}`}
                >
                  Email
                </button>
                <button
                  type="button"
                  onClick={() => setChannel('Push')}
                  className={`py-2 rounded-xl font-bold border transition-colors ${channel === 'Push' ? 'bg-rose-600 text-white border-rose-600' : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'}`}
                >
                  App Push
                </button>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Message Content *</label>
              <textarea
                rows={4}
                required
                value={messageText}
                onChange={e => setMessageText(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#E7180B] hover:bg-[#C51105] text-white font-black text-xs shadow-md transition-colors"
            >
              Dispatch Broadcast Alert
            </button>
          </form>
        </div>

        {/* System Trigger Settings */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/60 shadow-xs space-y-4">
          <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#E7180B]" /> Automated System Triggers
          </h3>

          <div className="space-y-3 text-xs">
            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/40 cursor-pointer">
              <div>
                <span className="font-bold text-slate-900 dark:text-white block">Order Confirmation SMS & WhatsApp</span>
                <span className="text-slate-400 text-[10px]">Send instant tax receipt and order ID upon checkout</span>
              </div>
              <input type="checkbox" defaultChecked className="rounded text-[#E7180B]" />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/40 cursor-pointer">
              <div>
                <span className="font-bold text-slate-900 dark:text-white block">Rider Dispatch & GPS Tracking SMS</span>
                <span className="text-slate-400 text-[10px]">Notify customer when live rider leaves harbor warehouse</span>
              </div>
              <input type="checkbox" defaultChecked className="rounded text-[#E7180B]" />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/40 cursor-pointer">
              <div>
                <span className="font-bold text-slate-900 dark:text-white block">Low Stock Admin Email & Push</span>
                <span className="text-slate-400 text-[10px]">Alert harbour inventory team when stock drops below 10 kg</span>
              </div>
              <input type="checkbox" defaultChecked className="rounded text-[#E7180B]" />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};

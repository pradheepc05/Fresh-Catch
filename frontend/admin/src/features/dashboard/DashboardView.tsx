import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  ShoppingBag, 
  TrendingUp, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  RotateCcw, 
  Users, 
  UserPlus, 
  Package, 
  AlertTriangle, 
  Truck, 
  Ticket,
  Calendar,
  Filter,
  Download
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  Legend 
} from 'recharts';
import { StatsCard } from '@admin/components/StatsCard';
import { 
  ANALYTICS_DAILY_SALES, 
  CATEGORY_SALES_PIE, 
  PAYMENT_METHOD_STATS 
} from '@fresh-catch/shared/constants/mockData';
import { Product, Order, Customer, InventoryItem } from '@fresh-catch/shared/types';
import { exportToCSV } from '@fresh-catch/shared/constants/exportUtils';
import { apiService } from '@fresh-catch/api-client/apiService';

interface DashboardViewProps {
  products?: Product[];
  orders?: Order[];
  customers?: Customer[];
  inventory?: InventoryItem[];
  onNavigate?: (view: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  products = [],
  orders = [],
  customers = [],
  inventory = [],
  onNavigate = (_view: string) => {}
}) => {
  const [timeframe, setTimeframe] = useState<'today' | 'weekly' | 'monthly'>('today');
  const [liveStats, setLiveStats] = useState<{
    expiredBatchesCount?: number;
    expiringSoonCount?: number;
    inventoryValue?: number;
    lowStockCount?: number;
  }>({});

  useEffect(() => {
    apiService
      .getDashboardStats()
      .then((res) => setLiveStats(res || {}))
      .catch(() => {});
  }, [orders, inventory]);

  // Key KPI metrics calculations
  const totalRevenueCalculated = orders.reduce((acc, o) => acc + o.grandTotal, 0);
  const pendingOrders = orders.filter(o => ['New', 'Confirmed', 'Preparing'].includes(o.deliveryStatus)).length;
  const completedOrders = orders.filter(o => o.deliveryStatus === 'Delivered').length;
  const cancelledOrders = orders.filter(o => o.deliveryStatus === 'Cancelled').length;
  const refundRequests = orders.filter(o => o.paymentStatus === 'Refunded' || o.deliveryStatus === 'Returned').length;
  
  const lowStockProducts = products.filter(p => p.stockQuantity > 0 && p.stockQuantity <= 10).length;
  const outOfStockProducts = products.filter(p => p.stockQuantity === 0).length;
  const availableProducts = products.filter(p => p.stockQuantity > 0).length;

  // Timeframe specific metrics & charts
  const timeframeData = {
    today: {
      revenueTitle: "Today's Revenue",
      revenueValue: totalRevenueCalculated || 95400,
      revenueChange: "+14.2%",
      revenueSubtext: "vs yesterday ₹83,500",
      ordersTitle: "Today's Orders",
      ordersValue: orders.length || 82,
      ordersSubtext: "Avg order ₹1,163",
      chartSubtext: "Hourly revenue vs profit margins (Today)",
      chartData: [
        { date: "06:00 AM", revenue: 8500, orders: 7, profit: 2800 },
        { date: "09:00 AM", revenue: 14200, orders: 12, profit: 4600 },
        { date: "12:00 PM", revenue: 22800, orders: 19, profit: 7400 },
        { date: "03:00 PM", revenue: 18500, orders: 16, profit: 6100 },
        { date: "06:00 PM", revenue: 21400, orders: 18, profit: 7100 },
        { date: "09:00 PM", revenue: 10000, orders: 10, profit: 3200 },
      ],
      paymentMethodStats: [
        { name: "Razorpay", count: 28, amount: 32400 },
        { name: "UPI (GPay/PhonePe)", count: 38, amount: 44100 },
        { name: "Cash on Delivery", count: 12, amount: 12900 },
        { name: "Stripe / Cards", count: 4, amount: 6000 }
      ]
    },
    weekly: {
      revenueTitle: "Weekly Revenue",
      revenueValue: 482700,
      revenueChange: "+18.6%",
      revenueSubtext: "vs last week ₹4,07,000",
      ordersTitle: "Weekly Orders",
      ordersValue: 413,
      ordersSubtext: "Avg order ₹1,168",
      chartSubtext: "Daily breakdown for current week",
      chartData: [
        { date: "Mon", revenue: 58200, orders: 50, profit: 18800 },
        { date: "Tue", revenue: 62400, orders: 53, profit: 20100 },
        { date: "Wed", revenue: 68900, orders: 58, profit: 22400 },
        { date: "Thu", revenue: 64100, orders: 55, profit: 20800 },
        { date: "Fri", revenue: 74200, orders: 63, profit: 24100 },
        { date: "Sat", revenue: 89500, orders: 76, profit: 28900 },
        { date: "Sun", revenue: 65400, orders: 58, profit: 21300 },
      ],
      paymentMethodStats: [
        { name: "Razorpay", count: 145, amount: 168000 },
        { name: "UPI (GPay/PhonePe)", count: 188, amount: 218000 },
        { name: "Cash on Delivery", count: 54, amount: 62000 },
        { name: "Stripe / Cards", count: 26, amount: 34700 }
      ]
    },
    monthly: {
      revenueTitle: "Monthly Revenue",
      revenueValue: 2145000,
      revenueChange: "+24.3%",
      revenueSubtext: "vs last month ₹17,25,000",
      ordersTitle: "Monthly Orders",
      ordersValue: 1840,
      ordersSubtext: "Avg order ₹1,165",
      chartSubtext: "4-week performance breakdown",
      chartData: [
        { date: "Week 1", revenue: 420000, orders: 360, profit: 136000 },
        { date: "Week 2", revenue: 485000, orders: 415, profit: 157000 },
        { date: "Week 3", revenue: 560000, orders: 480, profit: 181000 },
        { date: "Week 4", revenue: 680000, orders: 585, profit: 220000 },
      ],
      paymentMethodStats: [
        { name: "Razorpay", count: 640, amount: 745000 },
        { name: "UPI (GPay/PhonePe)", count: 820, amount: 955000 },
        { name: "Cash on Delivery", count: 260, amount: 305000 },
        { name: "Stripe / Cards", count: 120, amount: 140000 }
      ]
    }
  };

  const currentTF = timeframeData[timeframe];

  const handleExportDashboardSummary = () => {
    const summaryData = [
      { Metric: currentTF.revenueTitle, Value: `₹${currentTF.revenueValue.toLocaleString()}` },
      { Metric: currentTF.ordersTitle, Value: currentTF.ordersValue },
      { Metric: "Pending Orders", Value: pendingOrders },
      { Metric: "Completed Orders", Value: completedOrders },
      { Metric: "Cancelled Orders", Value: cancelledOrders },
      { Metric: "Total Customers", Value: customers.length },
      { Metric: "Available Products", Value: availableProducts },
      { Metric: "Low Stock Products", Value: lowStockProducts },
      { Metric: "Out of Stock Products", Value: outOfStockProducts }
    ];
    exportToCSV(summaryData, `FreshCatch_Dashboard_Summary_${timeframe}_${new Date().toISOString().slice(0, 10)}.csv`);
  };

  return (
    <div className="space-[#10B981] space-y-6 animate-fadeIn pb-10">
      {/* Top Banner Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700/60 text-slate-900 dark:text-white shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#E7180B]">
            <span className="w-2 h-2 rounded-full bg-[#E7180B] animate-ping"></span>
            Real-Time Seafood Operations
          </div>
          <h2 className="text-2xl font-black mt-1 tracking-tight text-slate-900 dark:text-white">
            Fresh Catch Executive Dashboard
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Cold chain logistics, harbour catch feeds, and live order processing status.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200/80 dark:border-slate-700 text-xs">
            <button
              onClick={() => setTimeframe('today')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                timeframe === 'today' ? 'bg-[#E7180B] text-white shadow-xs' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Today
            </button>
            <button
              onClick={() => setTimeframe('weekly')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                timeframe === 'weekly' ? 'bg-[#E7180B] text-white shadow-xs' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Weekly
            </button>
            <button
              onClick={() => setTimeframe('monthly')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                timeframe === 'monthly' ? 'bg-[#E7180B] text-white shadow-xs' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Monthly
            </button>
          </div>

          <button
            onClick={handleExportDashboardSummary}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold border border-slate-200 dark:border-slate-700 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-[#E7180B]" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Live Operations Alert Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <button
          onClick={() => onNavigate('low_stock')}
          className="text-left p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 hover:border-amber-400 transition-colors cursor-pointer"
        >
          <p className="text-[11px] font-bold uppercase text-amber-700 dark:text-amber-300">Low-Stock Alerts</p>
          <p className="text-lg font-black text-amber-900 dark:text-amber-100 mt-0.5">
            {liveStats.lowStockCount ?? lowStockProducts + outOfStockProducts} Items
          </p>
        </button>
        <button
          onClick={() => onNavigate('inventory')}
          className="text-left p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 hover:border-rose-400 transition-colors cursor-pointer"
        >
          <p className="text-[11px] font-bold uppercase text-rose-700 dark:text-rose-300">Expiry Monitoring</p>
          <p className="text-lg font-black text-rose-900 dark:text-rose-100 mt-0.5">
            {liveStats.expiringSoonCount ?? 0} Expiring · {liveStats.expiredBatchesCount ?? 0} Expired
          </p>
        </button>
        <button
          onClick={() => onNavigate('reports')}
          className="text-left p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 hover:border-emerald-400 transition-colors cursor-pointer"
        >
          <p className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-300">Live Inventory Valuation</p>
          <p className="text-lg font-black text-emerald-900 dark:text-emerald-100 mt-0.5">
            ₹{(liveStats.inventoryValue ?? inventory.reduce((s, i) => s + i.currentStock * i.costPrice, 0)).toLocaleString()}
          </p>
        </button>
      </div>

      {/* Analytics KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        <StatsCard
          title={currentTF.revenueTitle}
          value={`₹${currentTF.revenueValue.toLocaleString()}`}
          change={currentTF.revenueChange}
          isPositive={true}
          subtext={currentTF.revenueSubtext}
          icon={DollarSign}
        />
        <StatsCard
          title={currentTF.ordersTitle}
          value={currentTF.ordersValue}
          change="+8.5%"
          isPositive={true}
          subtext={currentTF.ordersSubtext}
          icon={ShoppingBag}
        />
        <StatsCard
          title="Pending Orders"
          value={pendingOrders}
          subtext="Requires dispatch action"
          icon={Clock}
          iconBgColor="bg-amber-50 dark:bg-amber-950/40"
          iconTextColor="text-amber-600 dark:text-amber-400"
        />
        <StatsCard
          title="Completed Orders"
          value={completedOrders || 74}
          change="98.2% fulfillment"
          isPositive={true}
          subtext="Delivered cold"
          icon={CheckCircle2}
          iconBgColor="bg-emerald-50 dark:bg-emerald-950/40"
          iconTextColor="text-emerald-600 dark:text-emerald-400"
        />
        <StatsCard
          title="Cancelled Orders"
          value={cancelledOrders}
          isPositive={false}
          subtext="Low cancellation rate"
          icon={XCircle}
          iconBgColor="bg-rose-50 dark:bg-rose-950/40"
          iconTextColor="text-rose-600 dark:text-rose-400"
        />
        <StatsCard
          title="Refund Requests"
          value={refundRequests}
          subtext="1 pending review"
          icon={RotateCcw}
          iconBgColor="bg-purple-50 dark:bg-purple-950/40"
          iconTextColor="text-purple-600 dark:text-purple-400"
        />
        <StatsCard
          title="Total Customers"
          value={customers.length || 1420}
          change="+28 today"
          isPositive={true}
          subtext="84% repeat buyers"
          icon={Users}
          iconBgColor="bg-cyan-50 dark:bg-cyan-950/40"
          iconTextColor="text-cyan-600 dark:text-cyan-400"
        />
        <StatsCard
          title="Total Products"
          value={products.length}
          subtext={`${availableProducts} Active SKU`}
          icon={Package}
        />
        <StatsCard
          title="Low Stock Alerts"
          value={lowStockProducts}
          subtext="Restock needed"
          icon={AlertTriangle}
          iconBgColor="bg-orange-50 dark:bg-orange-950/40"
          iconTextColor="text-orange-600 dark:text-orange-400"
        />
      </div>

      {/* Main Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales & Revenue Trend Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-100 dark:border-slate-700/60 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Revenue & Sales Performance
              </h3>
              <p className="text-xs text-slate-400">{currentTF.chartSubtext}</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              {currentTF.revenueChange} Growth
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={currentTF.chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E7180B" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#E7180B" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                <XAxis dataKey="date" stroke="#94A3B8" fontSize={12} />
                <YAxis stroke="#94A3B8" fontSize={12} tickFormatter={(val) => `₹${val >= 1000 ? `${val/1000}k` : val}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px', color: '#FFF' }}
                  formatter={(value: any) => [`₹${value.toLocaleString()}`, 'Amount']}
                />
                <Area type="monotone" dataKey="revenue" name="Gross Revenue" stroke="#E7180B" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                <Area type="monotone" dataKey="profit" name="Net Profit" stroke="#10B981" strokeWidth={2} fillOpacity={1} fill="url(#colorProfit)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Product Category Distribution */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-100 dark:border-slate-700/60 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Category Revenue Share
            </h3>
            <p className="text-xs text-slate-400">Fish vs Prawns vs Crab/Lobster</p>
          </div>

          <div className="h-56 w-full my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={CATEGORY_SALES_PIE}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {CATEGORY_SALES_PIE.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderRadius: '8px', color: '#FFF' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            {CATEGORY_SALES_PIE.map((cat) => (
              <div key={cat.name} className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }}></span>
                <span className="text-slate-600 dark:text-slate-300 font-medium truncate">{cat.name} ({cat.value}%)</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Secondary Charts & Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Methods Bar Breakdown */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-100 dark:border-slate-700/60 shadow-sm">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
            Payment Gateway Volume ({timeframe.toUpperCase()})
          </h3>
          <p className="text-xs text-slate-400 mb-4">Razorpay vs UPI vs COD vs Stripe</p>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={currentTF.paymentMethodStats}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.2} />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} tickFormatter={(v) => `₹${v >= 1000 ? `${v/1000}k` : v}`} />
                <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderRadius: '8px', color: '#FFF' }} />
                <Bar dataKey="amount" fill="#E7180B" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Orders Action Hub */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl p-6 border border-slate-100 dark:border-slate-700/60 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Live Dispatch Queue
              </h3>
              <p className="text-xs text-slate-400">Recent incoming seafood orders requiring packing</p>
            </div>
            <button
              onClick={() => onNavigate('orders')}
              className="text-xs font-bold text-[#E7180B] hover:underline"
            >
              View All Orders →
            </button>
          </div>

          <div className="space-y-3">
            {orders.slice(0, 3).map((order) => (
              <div
                key={order.id}
                onClick={() => onNavigate('orders')}
                className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-700/40 hover:bg-slate-100 dark:hover:bg-slate-700/80 cursor-pointer transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-slate-900 dark:text-white">{order.orderNumber}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                      {order.deliveryStatus}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{order.customerName} • {order.items.length} items</p>
                </div>

                <div className="text-right">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">₹{order.grandTotal.toFixed(2)}</span>
                  <p className="text-[10px] text-slate-400">{order.paymentMethod}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

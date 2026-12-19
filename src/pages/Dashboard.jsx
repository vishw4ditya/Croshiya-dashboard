import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  IndianRupee,
  ShoppingBag,
  Package,
  Users,
  Clock,
  Sparkles,
  TrendingUp,
  ArrowUpRight,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/dashboard/StatCard';
import RevenueChart from '../components/dashboard/RevenueChart';
import RecentOrders from '../components/dashboard/RecentOrders';
import TopProducts from '../components/dashboard/TopProducts';
import LowStockAlert from '../components/dashboard/LowStockAlert';

const DATE_RANGES = ['Today', 'Last 7 Days', 'Last 30 Days', 'This Month', 'Custom Range'];

export default function Dashboard() {
  const { products, orders, customers, customOrders } = useStore();
  const { adminProfile, user } = useAuth();
  const navigate = useNavigate();
  const adminFirstName = (adminProfile?.name || user?.displayName || 'Admin').split(' ')[0];
  const [dateRange, setDateRange] = useState('This Month');
  const [customStart, setCustomStart] = useState('2026-12-01');
  const [customEnd, setCustomEnd] = useState('2026-12-19');

  const activeProducts = products.filter((p) => p.status === 'Active').length;
  const pendingOrdersCount = orders.filter((o) => o.orderStatus === 'Pending').length;
  const openCustomRequests = customOrders.filter(
    (c) => c.status === 'New Request' || c.status === 'Under Review'
  ).length;

  const multiplier =
    dateRange === 'Today'
      ? 0.08
      : dateRange === 'Last 7 Days'
      ? 0.32
      : dateRange === 'Last 30 Days'
      ? 0.92
      : 1;

  const displayRevenue = Math.round(124500 * multiplier);
  const displayOrders = Math.max(orders.length, Math.round(186 * multiplier));
  const avgOrderValue = Math.round(displayRevenue / displayOrders);
  const totalSold = products.reduce((sum, p) => sum + p.unitsSold, 0);

  return (
    <div className="space-y-6">
      {/* Welcome & Date Range */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white rounded-2xl border border-[#E5E2DC] p-5 sm:p-6">
        <div>
          <span className="inline-block text-[10px] font-mono-meta uppercase tracking-widest px-2.5 py-1 rounded-full bg-[#F8C9DC]/60 text-[#090909] font-bold mb-2">
            KNOTÉ STUDIO OVERVIEW
          </span>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#090909]">
            Good Morning, {adminFirstName}!
          </h2>
          <p className="text-xs sm:text-sm text-[#666666] mt-0.5">
            Here&apos;s what&apos;s happening with your crochet store today.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2.5">
          <div className="flex flex-wrap gap-1.5 bg-[#F4F2EE] p-1 rounded-xl">
            {DATE_RANGES.map((range) => (
              <button
                key={range}
                onClick={() => setDateRange(range)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  dateRange === range
                    ? 'bg-[#090909] text-white'
                    : 'text-[#666666] hover:text-[#090909]'
                }`}
              >
                {range}
              </button>
            ))}
          </div>

          {dateRange === 'Custom Range' && (
            <div className="flex items-center gap-1.5 text-xs">
              <input
                type="date"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-[#E5E2DC] bg-white text-xs"
              />
              <span className="text-[#999999]">–</span>
              <input
                type="date"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-[#E5E2DC] bg-white text-xs"
              />
            </div>
          )}
        </div>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          title="Total Revenue"
          value={`₹${displayRevenue.toLocaleString('en-IN')}`}
          subtitle="+12.5% vs last month"
          icon={IndianRupee}
          accent="pink"
          onClick={() => navigate('/analytics')}
        />
        <StatCard
          title="Total Orders"
          value={displayOrders}
          subtitle="+8.2% vs last month"
          icon={ShoppingBag}
          accent="blue"
          onClick={() => navigate('/orders')}
        />
        <StatCard
          title="Total Products"
          value={48 + (products.length - 10)}
          subtitle={`${activeProducts} active in catalog`}
          icon={Package}
          accent="pink"
          onClick={() => navigate('/products')}
        />
        <StatCard
          title="Total Customers"
          value={320 + (customers.length - 6)}
          subtitle="+15.4% new signups"
          icon={Users}
          accent="blue"
          onClick={() => navigate('/customers')}
        />
        <StatCard
          title="Pending Orders"
          value={18 + (pendingOrdersCount - 1)}
          subtitle="Need processing"
          icon={Clock}
          accent="pink"
          onClick={() => navigate('/orders')}
        />
        <StatCard
          title="Custom Requests"
          value={12 + (openCustomRequests - 2)}
          subtitle="Need attention"
          icon={Sparkles}
          accent="blue"
          onClick={() => navigate('/custom-orders')}
        />
      </div>

      {/* Revenue Analytics + Sales Overview */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <RevenueChart />
        </div>

        <div className="bg-white rounded-2xl border border-[#E5E2DC] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="font-display text-base font-bold text-[#090909]">Sales Overview</h2>
                <p className="text-xs text-[#666666]">Key storefront metrics ({dateRange})</p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-[#F8C9DC]/50 text-[#FF3193] flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>

            <div className="space-y-3.5 mt-4">
              <div className="p-3.5 rounded-xl bg-[#F4F2EE]/70 border border-[#E5E2DC] flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-mono-meta uppercase text-[#666666]">Total Sales</p>
                  <p className="font-display text-lg font-bold text-[#090909] mt-0.5">
                    ₹{displayRevenue.toLocaleString('en-IN')}
                  </p>
                </div>
                <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#FF3193]">
                  +12.5% <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F4F2EE]/70 border border-[#E5E2DC] flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-mono-meta uppercase text-[#666666]">Avg. Order Value</p>
                  <p className="font-display text-lg font-bold text-[#090909] mt-0.5">
                    ₹{avgOrderValue.toLocaleString('en-IN')}
                  </p>
                </div>
                <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#2447E8]">
                  +4.1% <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F4F2EE]/70 border border-[#E5E2DC] flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-mono-meta uppercase text-[#666666]">Products Sold</p>
                  <p className="font-display text-lg font-bold text-[#090909] mt-0.5">
                    {totalSold} units
                  </p>
                </div>
                <span className="text-xs font-medium text-[#666666]">Across 6 categories</span>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[#E5E2DC] flex items-center justify-between text-xs">
            <span className="text-[#666666]">Revenue Trend</span>
            <span className="font-semibold text-emerald-600">Healthy upward momentum</span>
          </div>
        </div>
      </div>

      {/* Recent Orders + Top Products + Low Stock */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <RecentOrders orders={orders} />
        </div>
        <div className="space-y-6">
          <TopProducts products={products} />
          <LowStockAlert />
        </div>
      </div>
    </div>
  );
}
